-- Valdmora: cómo funciona la invitación a crear cuenta (Emiliano 2026-12-22: "Medir esta interacción").
-- El juego manda el evento 'inv' a la tabla events (metricas.sql) con a = show | skip | google | mail | ok y d = 6, 20 o 50
-- (el día de la partida en que apareció; d = 0 si entró a su cuenta desde el menú con una partida en curso).
-- Cuenta dispositivos distintos, sin los de las cuentas admin. Solo para cuentas admin.
create or replace function public.admin_invite(p_days int default 14) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare since timestamptz := now() - make_interval(days => greatest(1, least(p_days, 180))); out jsonb;
begin
  if not public.is_admin() then raise exception 'solo_admin'; end if;
  with adm as (select distinct dev from events where user_id in (select user_id from admins)),
  i as (select dev, data->>'a' a, data->>'d' d, data->>'nuevo' nuevo, data->>'nube' nube
        from events where ev = 'inv' and at >= since and dev not in (select dev from adm))
  select jsonb_agg(jsonb_build_object('d', g.d,
    'vieron', (select count(distinct dev) from i where i.d = g.d and a = 'show'),
    'cerraron', (select count(distinct dev) from i where i.d = g.d and a = 'skip'),
    'tocaron', (select count(distinct dev) from i where i.d = g.d and a in ('google', 'mail')),
    'google', (select count(distinct dev) from i where i.d = g.d and a = 'google'),
    'correo', (select count(distinct dev) from i where i.d = g.d and a = 'mail'),
    'crearon', (select count(distinct dev) from i where i.d = g.d and a = 'ok' and nuevo = '1'),
    'entraron', (select count(distinct dev) from i where i.d = g.d and a = 'ok' and nuevo = '0'),
    'guardadas', (select count(distinct dev) from i where i.d = g.d and a = 'ok' and nube = '1')) order by g.d::int)
  into out from (values ('6'), ('20'), ('50')) g(d);
  return out;
end $$;
revoke all on function public.admin_invite(int) from public, anon;
grant execute on function public.admin_invite(int) to authenticated;
