-- Valdmora: pagos con Paddle y membresía Corona (v202, Emiliano 2026-12-21).
-- Correr DESPUÉS de creditos.sql. Se puede correr más de una vez.
-- Las compras las acredita la función paddle-webhook (clave service_role); el navegador solo lee.
--
-- Beneficios de Corona (aprobados por Emiliano 2026-12-21, sin ventaja en combate):
--   1. 300 créditos por mes (anual: 3.600 juntos + un pueblo de regalo a elección)
--   2. el doble de créditos por jugar (20 por partida, 60 por victoria, tope diario 300)
--   3. un cosmético exclusivo por mes, que queda tuyo aunque canceles
--   4. 30 partidas en la nube en vez de 8 (lo aplica el juego)
--   5. corona dorada junto al nombre en el ranking y en las salas multijugador
--   6. acceso anticipado a lo nuevo (el juego mira wallet.corona)

create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users on delete cascade,
  provider text not null default 'paddle',
  sub_id text unique,
  status text not null,              -- active, trialing, past_due, paused, canceled
  plan text,                         -- 'mes' o 'anio'
  ends_at timestamptz,               -- fin del período pagado
  gift_pueblo integer not null default 0 check (gift_pueblo >= 0), -- pueblos de regalo sin elegir (plan anual)
  updated_at timestamptz not null default now()
);
alter table public.subscriptions enable row level security;
drop policy if exists subscriptions_own on public.subscriptions;
create policy subscriptions_own on public.subscriptions for select using (auth.uid() = user_id);

-- cosmético exclusivo de cada mes ('2026-12' → 'marco:corona'). Para sumar el de un mes nuevo:
-- insert into public.corona_items (month, item) values ('2027-02', 'estandarte:xxx'); (y el ítem en shop_items con active = false)
create table if not exists public.corona_items (month text primary key check (month ~ '^\d{4}-\d{2}$'), item text not null);
alter table public.corona_items enable row level security;
drop policy if exists corona_items_read on public.corona_items;
create policy corona_items_read on public.corona_items for select using (true);
insert into public.shop_items (id, kind, cost, active) values ('marco:corona', 'marco', 0, false)
  on conflict (id) do update set kind = excluded.kind, active = false;
insert into public.corona_items (month, item) values ('2026-12', 'marco:corona'), ('2027-01', 'marco:corona') on conflict do nothing;

create or replace function public.is_corona(p_user uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.subscriptions where user_id = p_user and status in ('active', 'trialing', 'past_due') and coalesce(ends_at, now() + interval '1 day') > now())
      or exists (select 1 from public.admins where user_id = p_user);
$$;

-- el cosmético del mes en curso (o el último cargado)
create or replace function public.corona_item_now() returns text
language sql stable security definer set search_path = public as $$
  select item from public.corona_items where month <= to_char(now() at time zone 'America/Argentina/Cordoba', 'YYYY-MM') order by month desc limit 1;
$$;

-- tu billetera, ahora con los datos de Corona. Al abrirla, un miembro recibe el cosmético del mes.
create or replace function public.my_wallet() returns jsonb
language plpgsql security definer set search_path = public as $$
declare w public.wallets; adm boolean; co boolean; s public.subscriptions; it text;
begin
  if auth.uid() is null then return null; end if;
  insert into public.wallets (user_id) values (auth.uid()) on conflict do nothing;
  co := public.is_corona(auth.uid());
  it := public.corona_item_now();
  if co and it is not null then
    update public.wallets set unlocks = array_append(unlocks, it), updated_at = now() where user_id = auth.uid() and not (it = any (unlocks));
    if found then insert into public.credit_log (user_id, delta, reason, ref) values (auth.uid(), 0, 'corona', it); end if;
  end if;
  select * into w from public.wallets where user_id = auth.uid();
  select * into s from public.subscriptions where user_id = auth.uid();
  adm := public.is_admin();
  return jsonb_build_object(
    'credits', w.credits,
    'unlocks', case when adm then (select coalesce(jsonb_agg(id), '[]'::jsonb) from public.shop_items) else to_jsonb(w.unlocks) end,
    'equipped', w.equipped,
    'admin', adm,
    'corona', co,
    'corona_plan', s.plan,
    'corona_status', s.status,
    'corona_until', s.ends_at,
    'gift', coalesce(s.gift_pueblo, 0),
    'cap', case when co then 300 else 150 end,
    'today', (select coalesce(sum(delta), 0) from public.credit_log where user_id = auth.uid() and reason in ('partida', 'victoria') and created_at > now() - interval '1 day'));
end $$;

-- créditos por jugar: Corona cobra el doble (20 / 60) con tope diario 300 en vez de 150
create or replace function public.award_result_credits() returns trigger
language plpgsql security definer set search_path = public as $$
declare base integer := 0; won integer := 0; got integer; room integer; ft text; co boolean; cap integer;
begin
  if coalesce(new.day, 0) >= 10 and new.feats is not null then
    foreach ft in array new.feats loop
      if ft in ('troll', 'gnomo', 'hada', 'centauro', 'triton', 'gigante') and exists (select 1 from public.shop_items where id = 'reino:' || ft and active) then
        insert into public.wallets (user_id) values (new.user_id) on conflict do nothing;
        update public.wallets set unlocks = array_append(unlocks, 'reino:' || ft), updated_at = now()
          where user_id = new.user_id and not ('reino:' || ft = any (unlocks));
        if found then insert into public.credit_log (user_id, delta, reason, ref) values (new.user_id, 0, 'hazana', 'reino:' || ft); end if;
      end if;
    end loop;
  end if;
  co := public.is_corona(new.user_id);
  cap := case when co then 300 else 150 end;
  if coalesce(new.day, 0) >= 10 then base := 10; end if;
  if new.win and coalesce(new.day, 0) >= 10 then won := 30; end if;
  if co then base := base * 2; won := won * 2; end if;
  if base + won = 0 then return new; end if;
  select cap - coalesce(sum(delta), 0) into room from public.credit_log
    where user_id = new.user_id and reason in ('partida', 'victoria') and created_at > now() - interval '1 day';
  got := least(base + won, greatest(room, 0));
  if got <= 0 then return new; end if;
  insert into public.wallets (user_id, credits) values (new.user_id, got)
    on conflict (user_id) do update set credits = public.wallets.credits + got, updated_at = now();
  insert into public.credit_log (user_id, delta, reason, ref) values (new.user_id, got, case when won > 0 then 'victoria' else 'partida' end, new.id::text);
  return new;
end $$;

-- pago de Corona (cada mes o cada año): créditos del período, cosmético del mes y, si es anual, un pueblo de regalo.
-- Idempotente por p_ref (id de la transacción de Paddle). Solo service_role.
create or replace function public.corona_payment(p_user uuid, p_plan text, p_ref text, p_ends_at timestamptz, p_sub_id text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare n integer; it text;
begin
  if p_plan not in ('mes', 'anio') or p_ref is null then raise exception 'datos'; end if;
  if exists (select 1 from public.credit_log where reason = 'corona' and ref = p_ref) then return jsonb_build_object('repetido', true); end if;
  n := case when p_plan = 'anio' then 3600 else 300 end;
  insert into public.subscriptions (user_id, sub_id, status, plan, ends_at, gift_pueblo)
    values (p_user, p_sub_id, 'active', p_plan, p_ends_at, case when p_plan = 'anio' then 1 else 0 end)
    on conflict (user_id) do update set sub_id = coalesce(excluded.sub_id, public.subscriptions.sub_id), status = 'active', plan = excluded.plan,
      ends_at = greatest(coalesce(excluded.ends_at, public.subscriptions.ends_at), coalesce(public.subscriptions.ends_at, excluded.ends_at)),
      gift_pueblo = public.subscriptions.gift_pueblo + case when p_plan = 'anio' then 1 else 0 end, updated_at = now();
  insert into public.wallets (user_id, credits) values (p_user, n)
    on conflict (user_id) do update set credits = public.wallets.credits + n, updated_at = now();
  insert into public.credit_log (user_id, delta, reason, ref) values (p_user, n, 'corona', p_ref);
  it := public.corona_item_now();
  if it is not null then update public.wallets set unlocks = array_append(unlocks, it) where user_id = p_user and not (it = any (unlocks)); end if;
  return jsonb_build_object('creditos', n);
end $$;

-- cambios de estado de la suscripción (alta, renovación, cancelación, pago atrasado). Solo service_role.
create or replace function public.corona_status(p_user uuid, p_sub_id text, p_status text, p_plan text, p_ends_at timestamptz) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_user is null then select user_id into p_user from public.subscriptions where sub_id = p_sub_id; end if;
  if p_user is null then return; end if;
  insert into public.subscriptions (user_id, sub_id, status, plan, ends_at) values (p_user, p_sub_id, p_status, p_plan, p_ends_at)
    on conflict (user_id) do update set sub_id = coalesce(excluded.sub_id, public.subscriptions.sub_id), status = excluded.status,
      plan = coalesce(excluded.plan, public.subscriptions.plan), ends_at = coalesce(excluded.ends_at, public.subscriptions.ends_at), updated_at = now();
end $$;

-- el pueblo de regalo del plan anual: el jugador lo elige en la Tienda
create or replace function public.claim_gift_pueblo(p_item text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s public.subscriptions;
begin
  if auth.uid() is null then raise exception 'sin_cuenta'; end if;
  if not exists (select 1 from public.shop_items where id = p_item and kind = 'reino' and active) or p_item = 'reino:umbral' then raise exception 'no_existe'; end if;
  select * into s from public.subscriptions where user_id = auth.uid() for update;
  if not found or s.gift_pueblo <= 0 then raise exception 'sin_regalo'; end if;
  insert into public.wallets (user_id) values (auth.uid()) on conflict do nothing;
  if exists (select 1 from public.wallets where user_id = auth.uid() and p_item = any (unlocks)) then raise exception 'ya_lo_tienes'; end if;
  update public.wallets set unlocks = array_append(unlocks, p_item), updated_at = now() where user_id = auth.uid();
  update public.subscriptions set gift_pueblo = gift_pueblo - 1, updated_at = now() where user_id = auth.uid();
  insert into public.credit_log (user_id, delta, reason, ref) values (auth.uid(), 0, 'regalo', p_item);
  return public.my_wallet();
end $$;

-- cosméticos de otros jugadores (ranking): ahora también dice si es Corona
create or replace function public.cosmetics_of(p_ids uuid[]) returns table (user_id uuid, equipped jsonb)
language sql stable security definer set search_path = public as $$
  select w.user_id, w.equipped || jsonb_build_object('corona', public.is_corona(w.user_id)) from public.wallets w where w.user_id = any (p_ids) limit 100;
$$;

revoke all on function public.is_corona(uuid) from public, anon, authenticated;
revoke all on function public.corona_item_now() from public, anon, authenticated;
revoke all on function public.corona_payment(uuid, text, text, timestamptz, text) from public, anon, authenticated;
revoke all on function public.corona_status(uuid, text, text, text, timestamptz) from public, anon, authenticated;
revoke all on function public.claim_gift_pueblo(text) from public, anon;
revoke all on function public.my_wallet() from public, anon;
revoke all on function public.award_result_credits() from public, anon, authenticated;
grant execute on function public.my_wallet() to authenticated;
grant execute on function public.claim_gift_pueblo(text) to authenticated;
grant execute on function public.cosmetics_of(uuid[]) to anon, authenticated;
