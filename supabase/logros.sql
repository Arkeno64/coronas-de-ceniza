-- Valdmora: logros con créditos y temporadas mensuales del ranking (Emiliano 2026-12-20, plan para que los jugadores vuelvan).
-- Los logros los detecta el juego; el servidor solo acepta ids del catálogo y paga cada uno una sola vez por cuenta.

create table if not exists public.achievements (
  user_id uuid not null references auth.users on delete cascade,
  id text not null,
  at timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.achievements enable row level security;
drop policy if exists achievements_own on public.achievements;
create policy achievements_own on public.achievements for select using (auth.uid() = user_id);

-- catálogo: id → créditos (el navegador no puede inventar otros)
create or replace function public.ach_catalog() returns jsonb language sql immutable as $$
  select '{"primera_sangre":5,"tutorial":10,"primera_victoria":20,"escaramuza":10,"reto":5,"racha3":15,"racha7":40,
           "corona":25,"conquista":40,"objetivo":25,"prestigio":25,"tres_capitales":20,"diez_ciudades":20,
           "maravilla":20,"veterano":30,"umbral":40,"superviviente":5}'::jsonb
$$;

create or replace function public.ach_unlock(p_ids text[]) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); cat jsonb := public.ach_catalog(); k text; got text[] := '{}'; cr integer := 0; n integer;
begin
  if uid is null then raise exception 'sin_cuenta'; end if;
  foreach k in array coalesce(p_ids, '{}') loop
    if cat ? k then
      insert into achievements (user_id, id) values (uid, k) on conflict do nothing;
      get diagnostics n = row_count;
      if n > 0 then got := got || k; cr := cr + (cat ->> k)::integer; end if;
    end if;
  end loop;
  if cr > 0 then
    insert into wallets (user_id) values (uid) on conflict do nothing;
    update wallets set credits = credits + cr, updated_at = now() where user_id = uid;
    insert into credit_log (user_id, delta, reason, ref) values (uid, cr, 'logro', array_to_string(got, ','));
  end if;
  return jsonb_build_object('new', to_jsonb(got), 'credits', cr, 'all', (select coalesce(jsonb_agg(id), '[]') from achievements where user_id = uid));
end $$;
revoke all on function public.ach_unlock(text[]) from public, anon;
grant execute on function public.ach_unlock(text[]) to authenticated;

-- temporada: el ranking de siempre, pero solo con las partidas terminadas este mes (hora de Argentina)
create or replace view public.season_leaderboard as
  select r.user_id, p.name, count(*) filter (where r.win) as wins, count(*) as games, max(r.prestige) as best_prestige, p.avatar, p.avatar_bg,
    sum((case when r.win then 100 else 0 end) + coalesce(r.prestige, 0) / 10 + coalesce(r.provinces, 0))::integer as score
  from results r left join profiles p on p.id = r.user_id
  where r.created_at >= (date_trunc('month', now() at time zone 'America/Argentina/Buenos_Aires') at time zone 'America/Argentina/Buenos_Aires')
  group by r.user_id, p.name, p.avatar, p.avatar_bg
  order by score desc, wins desc;
grant select on public.season_leaderboard to anon, authenticated;
