-- Valdmora: desafío del día (Emiliano 2026-12-20, plan para que los jugadores vuelvan).
-- Un mapa, un reino y unas reglas iguales para todos cada día (hora de Argentina). Se guarda tu mejor puntaje del día;
-- la primera partida terminada de cada día da créditos según tu racha de días seguidos: 10, 15, 20, 25 y 30 desde el 5.º día.

create table if not exists public.daily_scores (
  user_id uuid not null references auth.users on delete cascade,
  day date not null,
  score integer not null check (score between 0 and 5000),
  win boolean not null default false,
  f text check (length(f) <= 20),
  tries integer not null default 1,
  at timestamptz not null default now(),
  primary key (user_id, day)
);
alter table public.daily_scores enable row level security;
-- sin políticas: el navegador no lee la tabla; el ranking sale de reto_top()
drop policy if exists daily_scores_read on public.daily_scores;
create index if not exists daily_scores_day on public.daily_scores (day, score desc);

create or replace function public.reto_today() returns date
language sql stable as $$ select (now() at time zone 'America/Argentina/Buenos_Aires')::date $$;

-- racha: días seguidos con desafío terminado que llegan hasta p_day
create or replace function public.reto_streak(p_user uuid, p_day date) returns integer
language plpgsql stable security definer set search_path = public as $$
declare d date := p_day; n integer := 0;
begin
  while exists (select 1 from daily_scores where user_id = p_user and day = d) loop n := n + 1; d := d - 1; end loop;
  return n;
end $$;

create or replace function public.reto_submit(p_day date, p_score integer, p_win boolean, p_f text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); t date := public.reto_today(); first boolean; best integer; st integer; cr integer := 0; rk integer; tot integer;
begin
  if uid is null then raise exception 'sin_cuenta'; end if;
  if p_day is null or p_day < t - 1 or p_day > t then raise exception 'dia_invalido'; end if;
  p_score := least(greatest(coalesce(p_score, 0), 0), 5000);
  insert into daily_scores (user_id, day, score, win, f) values (uid, p_day, p_score, coalesce(p_win, false), left(p_f, 20))
  on conflict (user_id, day) do update set score = greatest(daily_scores.score, excluded.score), win = daily_scores.win or excluded.win, tries = daily_scores.tries + 1, at = now()
  returning (xmax = 0), score into first, best;
  st := public.reto_streak(uid, p_day);
  if first then
    cr := 10 + 5 * least(st - 1, 4);
    insert into wallets (user_id) values (uid) on conflict do nothing;
    update wallets set credits = credits + cr, updated_at = now() where user_id = uid;
    insert into credit_log (user_id, delta, reason, ref) values (uid, cr, 'desafio', 'reto:' || p_day);
  end if;
  select count(*) + 1 into rk from daily_scores where day = p_day and score > best;
  select count(*) into tot from daily_scores where day = p_day;
  return jsonb_build_object('best', best, 'streak', st, 'credits', cr, 'rank', rk, 'total', tot);
end $$;
revoke all on function public.reto_submit(date, integer, boolean, text) from public, anon;
grant execute on function public.reto_submit(date, integer, boolean, text) to authenticated;

-- ranking del día con nombre y avatar, y tu racha actual (aunque hoy todavía no hayas jugado)
create or replace function public.reto_top(p_day date) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'top', coalesce((select jsonb_agg(x order by x.score desc, x.at) from (
      select d.score, d.win, d.f, d.at, d.user_id = auth.uid() as me, p.name, p.avatar, p.avatar_bg
      from daily_scores d left join profiles p on p.id = d.user_id where d.day = p_day order by d.score desc, d.at limit 20) x), '[]'::jsonb),
    'total', (select count(*) from daily_scores where day = p_day),
    'mine', (select jsonb_build_object('score', d.score, 'rank', 1 + (select count(*) from daily_scores o where o.day = p_day and o.score > d.score))
             from daily_scores d where d.user_id = auth.uid() and d.day = p_day),
    'streak', case when auth.uid() is null then 0 else greatest(public.reto_streak(auth.uid(), p_day), public.reto_streak(auth.uid(), p_day - 1)) end)
$$;
grant execute on function public.reto_top(date) to anon, authenticated;
