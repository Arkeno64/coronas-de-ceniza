-- Jugadores en línea (Emiliano 2026-12-21: "Quiero ver la cantidad de jugadores que están en línea").
-- Usa la tabla events de metricas.sql: el juego manda un 'ping' por minuto con la pestaña a la vista
-- (y los eventos llegan en tandas de hasta 15 s). En línea = el dispositivo mandó algo en los últimos
-- 3 minutos y lo último no fue 'hide' (cerró o escondió la pestaña). Solo para cuentas admin.
create or replace function public.admin_online() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare out jsonb;
begin
  if not public.is_admin() then raise exception 'solo_admin'; end if;
  with adm as (select distinct dev from events where user_id in (select user_id from admins)),
  r as (select * from events where at >= now() - interval '24 hours'),
  last as (select distinct on (dev) dev, sess, at, ev, user_id from r order by dev, at desc),
  onl as (select * from last where at >= now() - interval '3 minutes' and ev <> 'hide'),
  lping as (select distinct on (dev) dev, data from r where ev = 'ping' and dev in (select dev from onl) order by dev, at desc),
  lopen as (select distinct on (dev) dev, data->>'dt' dt from events where ev = 'open' and dev in (select dev from onl) order by dev, at desc),
  who as (select distinct on (dev) dev, user_id from events where user_id is not null and dev in (select dev from onl) order by dev, at desc),
  lst as (
    select o.dev, o.at, (o.dev in (select dev from adm)) mio,
      coalesce(p.name, case when w.user_id is null then null else 'Sin apodo' end) quien,
      lo.dt, coalesce((lp.data->>'g')::int, 0) = 1 jugando, (lp.data->>'d')::int dia,
      (select round(extract(epoch from now() - min(x.at)) / 60) from events x where x.sess = o.sess) min_ses
    from onl o left join who w on w.dev = o.dev left join profiles p on p.id = w.user_id
      left join lping lp on lp.dev = o.dev left join lopen lo on lo.dev = o.dev),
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
    'lista', coalesce((select jsonb_agg(jsonb_build_object('quien', coalesce(quien, 'Invitado'), 'mio', mio, 'dt', dt, 'jugando', jugando, 'dia', dia, 'min', min_ses, 'at', at) order by mio, at desc) from lst), '[]'::jsonb),
    'por_hora', coalesce((select jsonb_agg(jsonb_build_object('h', hora, 'n', pico) order by hora) from h), '[]'::jsonb)
  ) into out;
  return out;
end $$;
revoke all on function public.admin_online() from public, anon;
grant execute on function public.admin_online() to authenticated;
