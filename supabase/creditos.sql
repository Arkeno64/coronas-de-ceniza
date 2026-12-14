-- Valdmora: créditos, desbloqueos (Umbral y cosméticos) y cuentas admin.
-- Los saldos y desbloqueos solo cambian por estas funciones (security definer):
-- el navegador puede leer su propia billetera, nunca escribirla.

create table if not exists public.wallets (
  user_id uuid primary key references auth.users on delete cascade,
  credits integer not null default 0 check (credits >= 0),
  unlocks text[] not null default '{}',
  equipped jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.wallets enable row level security;
drop policy if exists wallets_own on public.wallets;
create policy wallets_own on public.wallets for select using (auth.uid() = user_id);

create table if not exists public.credit_log (
  id bigserial primary key,
  user_id uuid not null references auth.users on delete cascade,
  delta integer not null,
  reason text not null,          -- 'partida', 'victoria', 'compra', 'desbloqueo', 'regalo'
  ref text,
  created_at timestamptz not null default now()
);
alter table public.credit_log enable row level security;
drop policy if exists credit_log_own on public.credit_log;
create policy credit_log_own on public.credit_log for select using (auth.uid() = user_id);
create index if not exists credit_log_user on public.credit_log (user_id, created_at desc);

-- catálogo: el precio vive en el servidor, el navegador no puede cambiarlo
create table if not exists public.shop_items (
  id text primary key,
  kind text not null,            -- 'reino', 'marco', 'fondo', 'estandarte', ...
  cost integer not null check (cost >= 0),
  active boolean not null default true
);
alter table public.shop_items enable row level security;
drop policy if exists shop_items_read on public.shop_items;
create policy shop_items_read on public.shop_items for select using (true);
insert into public.shop_items (id, kind, cost) values
  ('reino:umbral', 'reino', 300),
  ('reino:troll', 'reino', 250),
  ('reino:gnomo', 'reino', 250),
  ('reino:hada', 'reino', 250),
  ('reino:centauro', 'reino', 250),
  ('reino:triton', 'reino', 250),
  ('reino:gigante', 'reino', 250),
  ('marco:bronce', 'marco', 40),
  ('marco:plata', 'marco', 80),
  ('marco:oro', 'marco', 150),
  ('marco:ceniza', 'marco', 200),
  ('fondo:alba', 'fondo', 30),
  ('fondo:sal', 'fondo', 30),
  ('fondo:brasa', 'fondo', 30),
  ('fondo:noche', 'fondo', 30),
  ('avatar:dragon', 'avatar', 60),
  ('avatar:lobo', 'avatar', 60),
  ('avatar:cuervo', 'avatar', 60),
  ('avatar:ciervo', 'avatar', 60),
  ('avatar:kraken', 'avatar', 60),
  ('avatar:golem', 'avatar', 60),
  ('estandarte:leon', 'estandarte', 80),
  ('estandarte:torre', 'estandarte', 80),
  ('estandarte:espadas', 'estandarte', 80),
  ('estandarte:estrella', 'estandarte', 80),
  ('estandarte:calavera', 'estandarte', 80),
  ('ejercito:gala', 'ejercito', 120)
on conflict (id) do update set kind = excluded.kind, cost = excluded.cost;
-- pueblos nuevos: por ahora solo los trolls están a la venta; los demás se activan cuando tengan su arte
update public.shop_items set active = (id in ('reino:troll', 'reino:gigante', 'reino:hada', 'reino:centauro', 'reino:triton')) where id in ('reino:troll', 'reino:gnomo', 'reino:hada', 'reino:centauro', 'reino:triton', 'reino:gigante');

-- admins: sin políticas, nadie la lee ni la escribe desde el navegador
create table if not exists public.admins (user_id uuid primary key references auth.users on delete cascade);
alter table public.admins enable row level security;
insert into public.admins (user_id) values ('ea211a11-2da5-4b13-92cb-74427bd41adc') on conflict do nothing;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- tu billetera (la crea si no existe). Un admin tiene todo desbloqueado.
create or replace function public.my_wallet() returns jsonb
language plpgsql security definer set search_path = public as $$
declare w public.wallets; adm boolean;
begin
  if auth.uid() is null then return null; end if;
  insert into public.wallets (user_id) values (auth.uid()) on conflict do nothing;
  select * into w from public.wallets where user_id = auth.uid();
  adm := public.is_admin();
  return jsonb_build_object(
    'credits', w.credits,
    'unlocks', case when adm then (select coalesce(jsonb_agg(id), '[]'::jsonb) from public.shop_items) else to_jsonb(w.unlocks) end,
    'equipped', w.equipped,
    'admin', adm,
    'today', (select coalesce(sum(delta), 0) from public.credit_log where user_id = auth.uid() and reason in ('partida', 'victoria') and created_at > now() - interval '1 day'));
end $$;

-- desbloquear con créditos
create or replace function public.unlock_item(p_item text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare it public.shop_items; w public.wallets;
begin
  if auth.uid() is null then raise exception 'sin_cuenta'; end if;
  select * into it from public.shop_items where id = p_item and active;
  if not found then raise exception 'no_existe'; end if;
  insert into public.wallets (user_id) values (auth.uid()) on conflict do nothing;
  select * into w from public.wallets where user_id = auth.uid() for update;
  if p_item = any (w.unlocks) or public.is_admin() then return public.my_wallet(); end if;
  if w.credits < it.cost then raise exception 'sin_creditos'; end if;
  update public.wallets set credits = credits - it.cost, unlocks = array_append(unlocks, p_item), updated_at = now() where user_id = auth.uid();
  insert into public.credit_log (user_id, delta, reason, ref) values (auth.uid(), -it.cost, 'desbloqueo', p_item);
  return public.my_wallet();
end $$;

-- equipar un cosmético (slot 'marco', 'fondo'...). p_item null = quitarlo
create or replace function public.equip_item(p_slot text, p_item text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare w public.wallets;
begin
  if auth.uid() is null then raise exception 'sin_cuenta'; end if;
  if p_slot !~ '^[a-z]{2,16}$' then raise exception 'slot'; end if;
  insert into public.wallets (user_id) values (auth.uid()) on conflict do nothing;
  select * into w from public.wallets where user_id = auth.uid();
  if p_item is not null and not (p_item = any (w.unlocks) or public.is_admin()) then raise exception 'bloqueado'; end if;
  if p_item is not null and split_part(p_item, ':', 1) <> p_slot then raise exception 'slot'; end if;
  update public.wallets set equipped = case when p_item is null then equipped - p_slot else equipped || jsonb_build_object(p_slot, p_item) end, updated_at = now() where user_id = auth.uid();
  return public.my_wallet();
end $$;

-- cosméticos equipados de otros jugadores (para el ranking)
create or replace function public.cosmetics_of(p_ids uuid[]) returns table (user_id uuid, equipped jsonb)
language sql stable security definer set search_path = public as $$
  select user_id, equipped from public.wallets where user_id = any (p_ids) limit 100;
$$;

-- pueblos nuevos: el resultado guarda con qué pueblo jugaste y qué hazañas lograste
alter table public.results add column if not exists pueblo text;
alter table public.results add column if not exists feats text[];

-- créditos por jugar: al guardar el resultado de una partida terminada.
-- 10 por terminar una partida de 10 días o más, +30 si ganas. Tope 150 por día.
create or replace function public.award_result_credits() returns trigger
language plpgsql security definer set search_path = public as $$
declare base integer := 0; won integer := 0; got integer; room integer; ft text;
begin
  -- hazañas (partida de 10 días o más): desbloquean gratis el pueblo de cada una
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
  if coalesce(new.day, 0) >= 10 then base := 10; end if;
  if new.win and coalesce(new.day, 0) >= 10 then won := 30; end if;
  if base + won = 0 then return new; end if;
  select 150 - coalesce(sum(delta), 0) into room from public.credit_log
    where user_id = new.user_id and reason in ('partida', 'victoria') and created_at > now() - interval '1 day';
  got := least(base + won, greatest(room, 0));
  if got <= 0 then return new; end if;
  insert into public.wallets (user_id, credits) values (new.user_id, got)
    on conflict (user_id) do update set credits = public.wallets.credits + got, updated_at = now();
  insert into public.credit_log (user_id, delta, reason, ref) values (new.user_id, got, case when won > 0 then 'victoria' else 'partida' end, new.id::text);
  return new;
end $$;
drop trigger if exists results_credits on public.results;
create trigger results_credits after insert on public.results for each row execute function public.award_result_credits();

-- compras (para la pasarela de pago): solo el servidor con la clave service_role
create or replace function public.grant_credits(p_user uuid, p_amount integer, p_ref text) returns integer
language plpgsql security definer set search_path = public as $$
declare c integer;
begin
  if p_amount <= 0 then raise exception 'monto'; end if;
  if p_ref is not null and exists (select 1 from public.credit_log where reason = 'compra' and ref = p_ref) then
    select credits into c from public.wallets where user_id = p_user; return c; -- el aviso de pago llegó dos veces
  end if;
  insert into public.wallets (user_id, credits) values (p_user, p_amount)
    on conflict (user_id) do update set credits = public.wallets.credits + p_amount, updated_at = now()
    returning credits into c;
  insert into public.credit_log (user_id, delta, reason, ref) values (p_user, p_amount, 'compra', p_ref);
  return c;
end $$;

revoke all on function public.grant_credits(uuid, integer, text) from public, anon, authenticated;
revoke all on function public.award_result_credits() from public, anon, authenticated;
revoke all on function public.my_wallet() from public, anon;
revoke all on function public.unlock_item(text) from public, anon;
revoke all on function public.equip_item(text, text) from public, anon;
grant execute on function public.my_wallet() to authenticated;
grant execute on function public.unlock_item(text) to authenticated;
grant execute on function public.equip_item(text, text) to authenticated;
grant execute on function public.cosmetics_of(uuid[]) to anon, authenticated;
grant execute on function public.is_admin() to authenticated;
