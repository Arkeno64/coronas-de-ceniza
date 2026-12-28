-- Regalo de 100 créditos para quien crea su cuenta viniendo de itch.io (Emiliano 2026-12-28).
-- El juego la llama cuando la visita llegó con utm_source=itch. Se paga una sola vez por cuenta y solo a cuentas
-- creadas hace menos de 7 días, así una cuenta vieja no lo cobra. Se puede correr más de una vez. Correr después de creditos.sql.
create unique index if not exists credit_log_regalo_itch on public.credit_log (user_id) where reason = 'regalo' and ref = 'itch';

create or replace function public.claim_itch_gift() returns integer
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); n integer;
begin
  if uid is null then raise exception 'sin_cuenta'; end if;
  if not exists (select 1 from auth.users where id = uid and created_at > now() - interval '7 days') then return 0; end if;
  insert into credit_log (user_id, delta, reason, ref) values (uid, 100, 'regalo', 'itch')
    on conflict (user_id) where reason = 'regalo' and ref = 'itch' do nothing;
  get diagnostics n = row_count;
  if n = 0 then return 0; end if;
  insert into wallets (user_id, credits) values (uid, 100)
    on conflict (user_id) do update set credits = public.wallets.credits + 100, updated_at = now();
  return 100;
end $$;
revoke all on function public.claim_itch_gift() from public, anon;
grant execute on function public.claim_itch_gift() to authenticated;
