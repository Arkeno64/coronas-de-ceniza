-- Valdmora: artículos permanentes nuevos de la Tienda (frases, colores de nombre, estelas de marcha, auras de capital y lotes).
-- Correr después de creditos.sql y pagos.sql, y antes de publicar la versión que los muestra. Se puede correr más de una vez.

-- un lote es un ítem con la lista de lo que trae; no se guarda en la billetera, solo desbloquea sus ítems
alter table public.shop_items add column if not exists items text[];
alter table public.shop_items add column if not exists min_score integer not null default 0;

insert into public.shop_items (id, kind, cost, items) values
  ('titulo:murallas', 'titulo', 40, null),
  ('titulo:hierro', 'titulo', 40, null),
  ('titulo:pacto', 'titulo', 40, null),
  ('titulo:tregua', 'titulo', 40, null),
  ('titulo:mares', 'titulo', 60, null),
  ('titulo:rinde', 'titulo', 60, null),
  ('titulo:sal', 'titulo', 100, null),
  ('titulo:reino', 'titulo', 100, null),
  ('titulo:coronas', 'titulo', 150, null),
  ('titulo:ceniza', 'titulo', 250, null),
  ('titulo:trono', 'titulo', 400, null),
  ('nombre:plata', 'nombre', 60, null),
  ('nombre:brasa', 'nombre', 60, null),
  ('nombre:mar', 'nombre', 60, null),
  ('nombre:esmeralda', 'nombre', 60, null),
  ('estela:brasas', 'estela', 80, null),
  ('estela:hojas', 'estela', 80, null),
  ('estela:nieve', 'estela', 80, null),
  ('aura:dorada', 'aura', 100, null),
  ('aura:luna', 'aura', 100, null),
  ('aura:ceniza', 'aura', 100, null),
  ('avatar:fenix', 'avatar', 60, null),
  ('avatar:oso', 'avatar', 60, null),
  ('avatar:serpiente', 'avatar', 60, null),
  ('avatar:buho', 'avatar', 60, null),
  ('avatar:corona', 'avatar', 60, null),
  ('avatar:dama', 'avatar', 60, null),
  ('marco:hielo', 'marco', 150, null),
  ('marco:raices', 'marco', 150, null),
  ('marco:coral', 'marco', 150, null),
  ('gala:aldric', 'gala', 200, null),
  ('gala:varn', 'gala', 200, null),
  ('gala:thalyr', 'gala', 200, null),
  ('gala:eldwen', 'gala', 200, null),
  ('gala:khardun', 'gala', 200, null),
  ('gala:durnhal', 'gala', 200, null),
  ('gala:myrr', 'gala', 200, null),
  ('gala:saltmar', 'gala', 200, null),
  ('gala:umbral', 'gala', 200, null),
  ('gala:troll', 'gala', 200, null),
  ('gala:hada', 'gala', 200, null),
  ('gala:centauro', 'gala', 200, null),
  ('gala:triton', 'gala', 200, null),
  ('gala:gigante', 'gala', 200, null),
  ('lote:avatares', 'lote', 280, array['avatar:dragon', 'avatar:lobo', 'avatar:cuervo', 'avatar:ciervo', 'avatar:kraken', 'avatar:golem']),
  ('lote:estandartes', 'lote', 300, array['estandarte:leon', 'estandarte:torre', 'estandarte:espadas', 'estandarte:estrella', 'estandarte:calavera'])
on conflict (id) do update set kind = excluded.kind, cost = excluded.cost, items = excluded.items;

-- galas por facción: el juego muestra solo las que ya tienen su arte (lista GALAS en index.html), así este archivo no se vuelve a correr cuando llega otra
update public.shop_items set active = true where kind = 'gala';

-- frases que además piden puntos del ranking global (una victoria típica suma unos 500). Los puntos no se gastan.
update public.shop_items i set min_score = v.pts from (values
  ('titulo:mares', 500),
  ('titulo:rinde', 500),
  ('titulo:sal', 2500),
  ('titulo:reino', 2500),
  ('titulo:coronas', 10000),
  ('titulo:ceniza', 25000),
  ('titulo:trono', 75000)
) as v(id, pts) where i.id = v.id;

-- desbloquear con créditos. Un lote cobra solo la parte que te falta: precio del lote × (lo que falta / total), redondeado hacia arriba.
create or replace function public.unlock_item(p_item text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare it public.shop_items; w public.wallets; falta text[]; s_falta integer; s_total integer; precio integer;
begin
  if auth.uid() is null then raise exception 'sin_cuenta'; end if;
  select * into it from public.shop_items where id = p_item and active;
  if not found then raise exception 'no_existe'; end if;
  insert into public.wallets (user_id) values (auth.uid()) on conflict do nothing;
  select * into w from public.wallets where user_id = auth.uid() for update;
  if p_item = any (w.unlocks) or public.is_admin() then return public.my_wallet(); end if;
  if it.min_score > 0 and coalesce((select score from public.leaderboard where user_id = auth.uid()), 0) < it.min_score then raise exception 'sin_puntos'; end if;
  if it.kind = 'lote' then
    select array_agg(id order by id) filter (where not (id = any (w.unlocks))), coalesce(sum(cost) filter (where not (id = any (w.unlocks))), 0), sum(cost)
      into falta, s_falta, s_total from public.shop_items where id = any (it.items) and active;
    if falta is null then return public.my_wallet(); end if;
    precio := ceil(it.cost::numeric * s_falta / greatest(s_total, 1));
  else
    falta := array[p_item]; precio := it.cost;
  end if;
  if w.credits < precio then raise exception 'sin_creditos'; end if;
  update public.wallets set credits = credits - precio, unlocks = unlocks || falta, updated_at = now() where user_id = auth.uid();
  insert into public.credit_log (user_id, delta, reason, ref) values (auth.uid(), -precio, 'desbloqueo', p_item);
  return public.my_wallet();
end $$;
revoke all on function public.unlock_item(text) from public, anon;
grant execute on function public.unlock_item(text) to authenticated;

-- equipar: igual que antes, y además un lugar por facción para las galas ('gala_aldric' lleva 'gala:aldric')
create or replace function public.equip_item(p_slot text, p_item text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare w public.wallets;
begin
  if auth.uid() is null then raise exception 'sin_cuenta'; end if;
  if p_slot !~ '^([a-z]{2,16}|gala_[a-z]{2,16})$' or p_slot = 'gala' then raise exception 'slot'; end if;
  insert into public.wallets (user_id) values (auth.uid()) on conflict do nothing;
  select * into w from public.wallets where user_id = auth.uid();
  if p_item is not null and not (p_item = any (w.unlocks) or public.is_admin()) then raise exception 'bloqueado'; end if;
  if p_item is not null and not (split_part(p_item, ':', 1) = p_slot or (p_item like 'gala:%' and replace(p_item, ':', '_') = p_slot)) then raise exception 'slot'; end if;
  update public.wallets set equipped = case when p_item is null then equipped - p_slot else equipped || jsonb_build_object(p_slot, p_item) end, updated_at = now() where user_id = auth.uid();
  return public.my_wallet();
end $$;
revoke all on function public.equip_item(text, text) from public, anon;
grant execute on function public.equip_item(text, text) to authenticated;
