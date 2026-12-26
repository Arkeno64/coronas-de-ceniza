-- Borrar la cuenta desde el juego (2026-12-23, lo exige Google Play para la app de Android).
-- La persona borra su propia cuenta: auth.users y, en cascada, perfil, partidas, resultados, créditos,
-- logros, desafíos, compras de la tienda y la fila de la membresía. Las métricas quedan anónimas.
-- Si tiene la membresía Corona activa, primero tiene que cancelarla (si no, Paddle seguiría cobrando).
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'sin_sesion'; end if;
  if exists (select 1 from public.subscriptions where user_id = uid
             and status in ('active', 'trialing', 'past_due') and coalesce(ends_at, now() + interval '1 day') > now()) then
    raise exception 'corona_activa';
  end if;
  update public.events set user_id = null where user_id = uid;
  delete from auth.users where id = uid;
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
