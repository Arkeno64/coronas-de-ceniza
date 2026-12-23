-- Quién estuvo conectado con cuenta y de dónde vienen los invitados (Emiliano 2026-12-23: "En el dashboard quiero
-- saber quien estuvo conectado (con cuenta)" / "y de donde vienen los invitados"). Correr después de soy-yo.sql.
-- No crea tablas: lee events (metricas.sql). Solo para cuentas admin. Se puede correr más de una vez.

-- sitio de origen legible a partir del evento 'open' (ref = dominio que trajo al jugador; source = utm_source)
create or replace function public.origen_txt(d jsonb) returns text
language sql immutable set search_path = public as $$
  select case
    when v = '' then 'directo'
    when v ~* 'itch' then 'itch.io'
    when v ~* '^accounts\.google\.' then 'directo' -- vuelta del login de Google, no es de dónde llegó
    when v ~* '(^|\.)google(\.|$)' then 'Google'
    when v ~* '(^|\.)bing(\.com)?$' then 'Bing'
    when v ~* 'duckduckgo' then 'DuckDuckGo'
    when v ~* 'facebook|^fb(\.me)?$' then 'Facebook'
    when v ~* 'instagram' then 'Instagram'
    when v ~* '^t\.co$|(^|\.)x\.com$|twitter' then 'X / Twitter'
    when v ~* 'reddit' then 'Reddit'
    when v ~* 'discord' then 'Discord'
    when v ~* 'youtube|youtu\.be' then 'YouTube'
    when v ~* 'whatsapp' then 'WhatsApp'
    when v ~* 'tiktok' then 'TikTok'
    when v ~* 'teams\.|microsoft' then 'Microsoft Teams'
    when v ~* 'browsergamestop' then 'BrowserGameStop'
    when v ~* 'corone\.emilianomaza' then 'corone (dirección vieja)'
    when v ~* 'valdmora\.(com|online)$|emilianomaza\.com$' then 'directo'
    else lower(regexp_replace(v, '^(www|m|l|lm)\.', '')) end
  from (select coalesce(nullif(d->>'source', ''), d->>'ref', '') v) x
$$;
revoke all on function public.origen_txt(jsonb) from public, anon, authenticated;

-- sesiones de un conjunto de eventos: minutos = lo que duró o lo que dice el último ping, lo que sea mayor
-- (igual que admin_metrics)

-- 1) Cuentas que se conectaron en los últimos p_days días (sin las tuyas)
create or replace function public.admin_accounts(p_days int default 14) returns jsonb
language plpgsql stable security definer set search_path = public, auth as $$
declare since timestamptz := now() - make_interval(days => greatest(1, least(p_days, 180))); out jsonb;
begin
  if not public.is_admin() then raise exception 'solo_admin'; end if;
  with adm as (select dev from public.mis_dev()),
  e as (select * from public.events where at >= since and user_id is not null
          and user_id not in (select user_id from public.admins) and dev not in (select dev from adm)),
  ses as (select user_id, sess, greatest(extract(epoch from max(at) - min(at)) / 60,
            coalesce(max((data->>'m')::numeric) filter (where ev = 'ping'), 0)) mins from e group by 1, 2),
  lastev as (select distinct on (user_id) user_id, dev, at, ev from public.events
             where user_id in (select user_id from e) order by user_id, at desc),
  geo as (select distinct on (user_id) user_id, pais, so, nav from e
          where coalesce(pais, so, nav) is not null order by user_id, at desc),
  dt as (select distinct on (user_id) user_id, data->>'dt' dt from e where ev = 'open' order by user_id, at desc),
  firstall as (select user_id, min(at) f from public.events where user_id in (select user_id from e) group by 1),
  u as (
    select x.user_id, max(x.at) ultima,
      count(distinct x.dev) disp,
      count(*) filter (where x.ev = 'game_start') partidas,
      count(*) filter (where x.ev = 'game_end') terminadas,
      count(*) filter (where x.ev = 'game_end' and (x.data->>'win')::boolean) ganadas,
      max((x.data->>'d')::int) filter (where x.ev in ('day', 'ping')) dia_max
    from e x group by x.user_id)
  select coalesce(jsonb_agg(jsonb_build_object(
      'quien', coalesce(nullif(p.name, ''), 'Sin apodo'),
      'mail', au.email,
      'alta', coalesce(p.created_at, au.created_at),
      'primera', fa.f,
      'ultima', u.ultima,
      'en_linea', le.at >= now() - interval '3 minutes' and le.ev <> 'hide',
      'dev', le.dev,
      'sesiones', (select count(*) from ses s where s.user_id = u.user_id),
      'min', (select round(sum(mins)) from ses s where s.user_id = u.user_id),
      'partidas', u.partidas, 'terminadas', u.terminadas, 'ganadas', u.ganadas, 'dia_max', u.dia_max,
      'disp', u.disp, 'dt', dt.dt, 'pais', g.pais, 'so', g.so, 'nav', g.nav)
      order by u.ultima desc), '[]'::jsonb)
  into out
  from u left join public.profiles p on p.id = u.user_id left join auth.users au on au.id = u.user_id
    left join lastev le on le.user_id = u.user_id left join geo g on g.user_id = u.user_id
    left join dt on dt.user_id = u.user_id left join firstall fa on fa.user_id = u.user_id;
  return out;
end $$;
revoke all on function public.admin_accounts(int) from public, anon;
grant execute on function public.admin_accounts(int) to authenticated;

-- 2) Invitados (dispositivos que nunca entraron con cuenta) de los últimos p_days días: de dónde vinieron
--    (el primer 'open' de ese dispositivo), de qué país, y cuánto jugaron
create or replace function public.admin_guests(p_days int default 14) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare since timestamptz := now() - make_interval(days => greatest(1, least(p_days, 180))); out jsonb;
begin
  if not public.is_admin() then raise exception 'solo_admin'; end if;
  with adm as (select dev from public.mis_dev()),
  cta as (select distinct dev from public.events where user_id is not null),
  e as (select * from public.events where at >= since and dev not in (select dev from adm) and dev not in (select dev from cta)),
  devs as (select dev, min(at) primera, max(at) ultima, count(distinct sess) sesiones,
             count(*) filter (where ev = 'game_start') partidas,
             max((data->>'gm')::numeric) filter (where ev = 'ping') gm
           from e group by dev),
  fopen as (select distinct on (dev) dev, at, data from public.events
            where ev = 'open' and dev in (select dev from devs) order by dev, at),
  geo as (select distinct on (dev) dev, pais, so, nav from e where coalesce(pais, so, nav) is not null order by dev, at desc),
  g as (select d.*, public.origen_txt(coalesce(f.data, '{}'::jsonb)) origen, f.data->>'campaign' camp, f.data->>'medium' medio,
          f.data->>'dt' dt, f.at < since nuevo_no, x.pais, x.so, x.nav
        from devs d left join fopen f on f.dev = d.dev left join geo x on x.dev = d.dev)
  select jsonb_build_object(
    'total', (select count(*) from g),
    'por_origen', coalesce((select jsonb_agg(z order by z.n desc) from (
        select origen k, count(*) n, count(*) filter (where partidas > 0) jugaron, count(*) filter (where gm >= 10) min10,
          count(*) filter (where sesiones > 1 or ultima::date > primera::date) volvieron
        from g group by 1) z), '[]'::jsonb),
    'por_pais', coalesce((select jsonb_agg(z order by z.n desc) from (
        select coalesce(pais, '?') k, count(*) n, count(*) filter (where partidas > 0) jugaron from g group by 1 limit 30) z), '[]'::jsonb),
    'lista', coalesce((select jsonb_agg(z order by z.ultima desc) from (
        select dev, origen, camp, medio, pais, so, nav, dt, primera, ultima, sesiones, partidas, round(coalesce(gm, 0)) gm,
          not nuevo_no nuevo
        from g order by ultima desc limit 100) z), '[]'::jsonb)
  ) into out;
  return out;
end $$;
revoke all on function public.admin_guests(int) from public, anon;
grant execute on function public.admin_guests(int) to authenticated;
