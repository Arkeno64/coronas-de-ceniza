-- Interés en un pueblo que todavía no existe (Emiliano 2026-12-27): cuántos dispositivos vieron la tarjeta
-- «Próximamente», cuántos la abrieron y cuántos tocaron «Me interesa». Cuenta dispositivos, no toques.
-- Usa mis_dev() (soy-yo.sql). Solo lectura; se puede correr más de una vez.
create or replace function public.admin_interest(p_days int default 14) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare since timestamptz := now() - make_interval(days => greatest(1, least(p_days, 180))); out jsonb;
begin
  if not public.is_admin() then raise exception 'solo_admin'; end if;
  with e as (select * from public.events where at >= since and ev = 'interes' and dev not in (select dev from public.mis_dev())),
  itch as (select distinct dev from public.events where ev = 'open' and data->>'source' = 'itch' and dev in (select dev from e)),
  r as (select data->>'p' p, case when dev in (select dev from itch) then 'itch.io' else 'valdmora.com' end sitio, data->>'d' lugar, data->>'a' a, dev from e)
  select coalesce(jsonb_agg(z order by z.p, z.sitio nulls first, z.lugar nulls first), '[]'::jsonb) into out from (
    select p, sitio, lugar, count(distinct dev) filter (where a = 'vio') vieron,
      count(distinct dev) filter (where a = 'abrio') abrieron, count(distinct dev) filter (where a = 'toco') tocaron
    from r group by grouping sets ((p), (p, sitio, lugar))) z;
  return out;
end $$;
revoke all on function public.admin_interest(int) from public, anon;
grant execute on function public.admin_interest(int) to authenticated;
