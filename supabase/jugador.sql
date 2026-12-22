-- (Ya aplicado en producción el 2026-12-22.) La partida de cada jugador en línea (Emiliano 2026-12-22: "a cada usuario que está listado pueda entrar y ver
-- número de ciudades, número de tropas y si está avanzando o no"). Correr después de en-linea-origen.sql.
-- No crea tablas: el juego manda la foto de la partida (data.s) y las órdenes dadas (data.o) dentro del ping de cada minuto.
-- Se puede correr más de una vez.

-- 1) admin_online(): igual que antes, más el identificador del dispositivo para poder abrir a cada jugador
create or replace function public.admin_online() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare out jsonb;
begin
  if not public.is_admin() then raise exception 'solo_admin'; end if;
  with adm as ( -- mis_dev(): ver soy-yo.sql
    select dev from mis_dev()),
  r as (select * from events where at >= now() - interval '24 hours'),
  last as (select distinct on (dev) dev, sess, at, ev, user_id from r order by dev, at desc),
  onl as (select * from last where at >= now() - interval '3 minutes' and ev <> 'hide'),
  lping as (select distinct on (dev) dev, data from r where ev = 'ping' and dev in (select dev from onl) order by dev, at desc),
  lopen as (select distinct on (dev) dev, data->>'dt' dt from events where ev = 'open' and dev in (select dev from onl) order by dev, at desc),
  lgeo as (select distinct on (dev) dev, pais, so, nav from r where ev in ('open', 'ping') and coalesce(pais, so, nav) is not null and dev in (select dev from onl) order by dev, at desc),
  who as (select distinct on (dev) dev, user_id from events where user_id is not null and dev in (select dev from onl) order by dev, at desc),
  lst as (
    select o.dev, o.at, (o.dev in (select dev from adm)) mio,
      coalesce(p.name, case when w.user_id is null then null else 'Sin apodo' end) quien,
      lo.dt, lg.pais, lg.so, lg.nav, coalesce((lp.data->>'g')::int, 0) = 1 jugando, (lp.data->>'d')::int dia,
      (select round(extract(epoch from now() - min(x.at)) / 60) from events x where x.sess = o.sess) min_ses
    from onl o left join who w on w.dev = o.dev left join profiles p on p.id = w.user_id
      left join lping lp on lp.dev = o.dev left join lopen lo on lo.dev = o.dev left join lgeo lg on lg.dev = o.dev),
  -- cuántos a la vez, de a 5 minutos, en las últimas 24 h (sin los tuyos)
  b as (select date_trunc('hour', at) + floor(extract(minute from at) / 5) * interval '5 minutes' t, count(distinct dev) n
        from r where dev not in (select dev from adm) group by 1),
  h as (select date_trunc('hour', t) hora, max(n) pico from b group by 1)
  select jsonb_build_object(
    'ahora', now(),
    'en_linea', (select count(*) from lst where not mio),
    'jugando', (select count(*) from lst where not mio and jugando),
    'con_cuenta', (select count(*) from lst where not mio and quien is not null),
    'tuyos', (select count(*) from lst where mio),
    'pico_24h', coalesce((select max(n) from b), 0),
    'pico_24h_a', (select t from b order by n desc, t desc limit 1),
    'unicos_24h', (select count(distinct dev) from r where dev not in (select dev from adm)),
    'lista', coalesce((select jsonb_agg(jsonb_build_object('dev', dev, 'quien', coalesce(quien, 'Invitado'), 'mio', mio, 'dt', dt, 'pais', pais, 'so', so, 'nav', nav, 'jugando', jugando, 'dia', dia, 'min', min_ses, 'at', at) order by mio, at desc) from lst), '[]'::jsonb),
    'por_hora', coalesce((select jsonb_agg(jsonb_build_object('h', hora, 'n', pico) order by hora) from h), '[]'::jsonb)
  ) into out;
  return out;
end $$;
revoke all on function public.admin_online() from public, anon;
grant execute on function public.admin_online() to authenticated;

-- 2) admin_player(): la última partida de un dispositivo. Solo para cuentas admin.
create or replace function public.admin_player(p_dev text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare g record; out jsonb;
begin
  if not public.is_admin() then raise exception 'solo_admin'; end if;
  select at, ev, data, ver into g from events where dev = p_dev and ev in ('game_start', 'game_load') order by at desc limit 1;
  select jsonb_build_object(
    'ahora', now(),
    'desde', g.at,
    'mano', exists (select 1 from admin_devs where dev = p_dev), -- marcado con «Soy yo» (soy-yo.sql)
    'inicio', case when g.at is null then null else jsonb_build_object('ev', g.ev, 'ver', g.ver) || g.data end,
    -- avisos de cada minuto de esa partida, del más viejo al más nuevo (las últimas 3 horas de juego como mucho)
    'pings', coalesce((select jsonb_agg(jsonb_build_object('at', at, 'g', data->'g', 'd', data->'d', 'gm', data->'gm', 's', data->'s', 'o', data->'o') order by at)
      from (select at, data from events where dev = p_dev and ev = 'ping' and at >= g.at order by at desc limit 180) z), '[]'::jsonb),
    'hechos', coalesce((select jsonb_agg(jsonb_build_object('at', at, 'ev', ev, 'data', data - 's') order by at desc)
      from (select at, ev, data from events where dev = p_dev and at >= g.at and ev in ('game_start', 'game_load', 'day', 'tut', 'tut_end', 'conq1', 'city', 'city_lost', 'game_end') order by at desc limit 15) z), '[]'::jsonb),
    'historia', (select jsonb_build_object('primera', min(at), 'sesiones', count(distinct sess), 'partidas', count(*) filter (where ev = 'game_start'), 'terminadas', count(*) filter (where ev = 'game_end')) from events where dev = p_dev)
  ) into out;
  return out;
end $$;
revoke all on function public.admin_player(text) from public, anon;
grant execute on function public.admin_player(text) to authenticated;
