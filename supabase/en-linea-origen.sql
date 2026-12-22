-- De dónde es y con qué juega cada jugador en línea (Emiliano 2026-12-22: "de donde son, en que dispositivo
-- estan y si soy yo o no"). Reemplaza a en-linea.sql: trae la misma admin_online() con país, sistema y navegador.
-- El país lo pone Cloudflare en la cabecera cf-ipcountry de cada pedido (código de 2 letras) y el sistema y el
-- navegador salen del user-agent. Se guarda solo ese resumen: ni la IP ni el user-agent completo.
-- Se puede correr más de una vez.
alter table public.events add column if not exists pais text, add column if not exists so text, add column if not exists nav text;

create or replace function public.events_origen() returns trigger
language plpgsql set search_path = public as $$
declare h jsonb; ua text; c text;
begin
  -- siempre los pone el servidor: lo que mande el navegador en estas columnas se descarta
  new.pais := null; new.so := null; new.nav := null;
  if new.ev not in ('open', 'ping') then return new; end if;
  h := nullif(current_setting('request.headers', true), '')::jsonb;
  c := upper(h->>'cf-ipcountry');
  if c ~ '^[A-Z]{2}$' and c <> 'XX' then new.pais := c; end if; -- XX = desconocido, T1 = Tor
  ua := h->>'user-agent';
  new.so := case when ua ~ 'iPhone|iPod' then 'iPhone' when ua ~ 'iPad' then 'iPad' when ua ~ 'Android' then 'Android'
    when ua ~ 'Windows' then 'Windows' when ua ~ 'CrOS' then 'ChromeOS' when ua ~ 'Macintosh|Mac OS X' then 'Mac' when ua ~ 'Linux|X11' then 'Linux' end;
  new.nav := case when ua ~ 'Instagram' then 'Instagram' when ua ~ 'FBAN|FBAV' then 'Facebook' when ua ~ 'Edg(e|A|iOS)?/' then 'Edge'
    when ua ~ 'OPR/|Opera' then 'Opera' when ua ~ 'SamsungBrowser' then 'Samsung Internet' when ua ~ 'Firefox/|FxiOS' then 'Firefox'
    when ua ~ 'Chrome/|CriOS' then 'Chrome' when ua ~ 'Safari/' then 'Safari' end;
  return new;
exception when others then return new; -- medir nunca puede frenar el guardado de un evento
end $$;
drop trigger if exists events_origen on public.events;
create trigger events_origen before insert on public.events for each row execute function public.events_origen();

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
    'lista', coalesce((select jsonb_agg(jsonb_build_object('quien', coalesce(quien, 'Invitado'), 'mio', mio, 'dt', dt, 'pais', pais, 'so', so, 'nav', nav, 'jugando', jugando, 'dia', dia, 'min', min_ses, 'at', at) order by mio, at desc) from lst), '[]'::jsonb),
    'por_hora', coalesce((select jsonb_agg(jsonb_build_object('h', hora, 'n', pico) order by hora) from h), '[]'::jsonb)
  ) into out;
  return out;
end $$;
revoke all on function public.admin_online() from public, anon;
grant execute on function public.admin_online() to authenticated;
