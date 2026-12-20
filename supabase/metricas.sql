-- Valdmora: métricas de uso (Emiliano 2026-12-20: "necesito que empecemos a medir todo en el juego").
-- El navegador solo puede INSERTAR eventos (cuentas e invitados); nadie los lee salvo admin_metrics(),
-- que solo responde a las cuentas de la tabla admins.

create table if not exists public.events (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  user_id uuid default auth.uid(),
  dev text not null check (length(dev) between 4 and 40),   -- id anónimo del dispositivo (localStorage)
  sess text not null check (length(sess) between 4 and 40), -- una sesión = la pestaña abierta (30 min sin uso = otra)
  ev text not null check (length(ev) between 1 and 40),
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 3000),
  ver text check (length(ver) <= 12),
  client_at timestamptz
);
alter table public.events enable row level security;
drop policy if exists events_insert on public.events;
create policy events_insert on public.events for insert to anon, authenticated
  with check (user_id is not distinct from auth.uid());
revoke select, update, delete on public.events from anon, authenticated;
grant insert on public.events to anon, authenticated;
create index if not exists events_at on public.events (at);
create index if not exists events_dev on public.events (dev, at);
create index if not exists events_ev on public.events (ev, at);

-- Tablero para el admin: todo en un JSON. p_days = días hacia atrás.
create or replace function public.admin_metrics(p_days int default 14) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare since timestamptz := now() - make_interval(days => greatest(1, least(p_days, 180))); out jsonb;
begin
  if not public.is_admin() then raise exception 'solo_admin'; end if;
  -- se excluyen los dispositivos de los admins para no medirse a uno mismo
  with adm as (select distinct dev from events where user_id in (select user_id from admins)),
  e as (select * from events where at >= since and dev not in (select dev from adm)),
  allx as (select * from events where dev not in (select dev from adm)),
  firsts as (select dev, min(at) f from allx group by dev),
  newd as (select f.dev, f.f from firsts f where f.f >= since),
  sess as (
    select sess, dev, min(at) a, max(at) b,
      greatest(extract(epoch from max(at) - min(at)) / 60, coalesce(max((data->>'m')::numeric) filter (where ev = 'ping'), 0)) mins,
      bool_or(user_id is not null) acct
    from e group by sess, dev),
  daily as (
    select d::date as dia,
      (select count(distinct dev) from e where e.at::date = d::date) act,
      (select count(*) from newd where newd.f::date = d::date) nuevos,
      (select count(*) from sess where sess.a::date = d::date) sesiones,
      (select round(avg(mins), 1) from sess where sess.a::date = d::date) min_prom,
      (select count(*) from e where e.at::date = d::date and e.ev = 'game_start') partidas,
      (select count(*) from e where e.at::date = d::date and e.ev = 'game_end') terminadas
    from generate_series(since::date, now()::date, interval '1 day') d),
  -- embudo: de los dispositivos nuevos del período, cuántos llegaron a cada paso (en cualquier momento)
  steps(n, label, cond) as (values
    (1, 'Abrió el juego', 'open'), (2, 'Vio el menú', 'scr:menu'), (3, 'Entró a Nueva partida', 'clk:startBtn'),
    (4, 'Empezó una partida', 'game_start'), (5, 'Jugó 3 minutos', 'min3'), (6, 'Misión 1 del tutorial', 'tut:1'),
    (7, 'Primera conquista', 'conq1'), (8, 'Tutorial completo', 'tut_end'), (9, 'Jugó 10 minutos', 'min10'),
    (10, 'Llegó al día 10', 'day:10'), (11, 'Jugó 30 minutos', 'min30'), (12, 'Terminó una partida', 'game_end'),
    (13, 'Volvió otro día', 'back')),
  hits as (
    select n.dev,
      bool_or(x.ev = 'open') "open",
      bool_or(x.ev = 'scr' and x.data->>'s' = 'menu') menu,
      bool_or(x.ev = 'clk' and x.data->>'id' = 'startBtn') nueva,
      bool_or(x.ev = 'game_start') gs,
      bool_or(x.ev = 'ping' and (x.data->>'gm')::numeric >= 3) m3,
      bool_or(x.ev = 'tut' and (x.data->>'i')::int >= 1) t1,
      bool_or(x.ev = 'conq1') c1,
      bool_or(x.ev = 'tut_end') te,
      bool_or(x.ev = 'ping' and (x.data->>'gm')::numeric >= 10) m10,
      bool_or(x.ev = 'day' and (x.data->>'d')::int >= 10) d10,
      bool_or(x.ev = 'ping' and (x.data->>'gm')::numeric >= 30) m30,
      bool_or(x.ev = 'game_end') ge,
      bool_or(x.at::date > n.f::date) back,
      bool_or(x.at::date = n.f::date + 1) d1,
      bool_or(x.at::date between n.f::date + 6 and n.f::date + 8) d7
    from newd n join allx x on x.dev = n.dev group by n.dev),
  firstsess as (select distinct on (dev) dev, sess from allx where dev in (select dev from newd) order by dev, at),
  lastev as (
    select distinct on (fs.dev) fs.dev, case when x.ev in ('scr', 'clk') then x.ev || ':' || coalesce(x.data->>'s', x.data->>'id', '?') else x.ev end k
    from firstsess fs join allx x on x.sess = fs.sess and x.ev <> 'ping' order by fs.dev, x.at desc)
  select jsonb_build_object(
    'desde', since,
    'resumen', jsonb_build_object(
      'dispositivos', (select count(distinct dev) from e),
      'nuevos', (select count(*) from newd),
      'cuentas', (select count(distinct user_id) from e where user_id is not null),
      'sesiones', (select count(*) from sess),
      'min_prom', (select round(avg(mins), 1) from sess),
      'min_mediana', (select round((percentile_cont(0.5) within group (order by mins))::numeric, 1) from sess),
      'partidas', (select count(*) from e where ev = 'game_start'),
      'terminadas', (select count(*) from e where ev = 'game_end'),
      'victorias', (select count(*) from e where ev = 'game_end' and (data->>'win')::boolean)),
    'diario', (select coalesce(jsonb_agg(daily order by dia desc), '[]') from daily),
    'embudo', (select jsonb_agg(jsonb_build_object('paso', label, 'n', c) order by n) from (
      select s.n, s.label, (select count(*) from hits h where case s.n
        when 1 then h."open" when 2 then h.menu when 3 then h.nueva when 4 then h.gs when 5 then h.m3 when 6 then h.t1
        when 7 then h.c1 when 8 then h.te when 9 then h.m10 when 10 then h.d10 when 11 then h.m30 when 12 then h.ge else h.back end) c
      from steps s) z),
    'retencion', jsonb_build_object('n', (select count(*) from hits), 'd1', (select count(*) from hits where d1), 'd7', (select count(*) from hits where d7)),
    'cohortes', (select coalesce(jsonb_agg(c order by c.dia desc), '[]') from (
      select n.f::date as dia, count(*) as n, count(*) filter (where h.d1) d1, count(*) filter (where h.d7) d7, count(*) filter (where h.back) volvio
      from newd n join hits h using (dev) group by 1) c),
    'se_fueron_en', (select coalesce(jsonb_agg(z order by z.n desc), '[]') from (select k, count(*) n from lastev group by k order by 2 desc limit 15) z),
    'dispositivo', (select coalesce(jsonb_object_agg(k, n), '{}') from (select coalesce(data->>'dt', '?') k, count(distinct dev) n from e where ev = 'open' group by 1) z),
    'origen', (select coalesce(jsonb_agg(z order by z.n desc), '[]') from (select coalesce(nullif(data->>'ref', ''), 'directo') k, count(distinct dev) n from e where ev = 'open' group by 1 order by 2 desc limit 12) z),
    'invitado_vs_cuenta', jsonb_build_object('cuenta', (select count(*) from sess where acct), 'invitado', (select count(*) from sess where not acct)),
    'reinos', (select coalesce(jsonb_agg(z order by z.n desc), '[]') from (select data->>'f' k, count(*) n from e where ev = 'game_start' group by 1 order by 2 desc) z),
    'clics', (select coalesce(jsonb_agg(z order by z.n desc), '[]') from (select data->>'id' k, count(*) n, count(distinct dev) d from e where ev = 'clk' group by 1 order by 2 desc limit 30) z),
    'pantallas', (select coalesce(jsonb_agg(z order by z.n desc), '[]') from (select data->>'s' k, count(*) n, count(distinct dev) d from e where ev = 'scr' group by 1 order by 2 desc limit 30) z),
    'errores', (select coalesce(jsonb_agg(z order by z.n desc), '[]') from (select left(data->>'m', 140) k, count(*) n, count(distinct dev) d, max(ver) ver from e where ev = 'err' group by 1 order by 2 desc limit 15) z),
    'finales', (select coalesce(jsonb_agg(z order by z.n desc), '[]') from (select coalesce(data->>'path', '?') || case when (data->>'win')::boolean then ' (ganó)' else ' (perdió)' end k, count(*) n, round(avg((data->>'d')::numeric)) dia, round(avg((data->>'gm')::numeric)) min from e where ev = 'game_end' group by 1 order by 2 desc) z)
  ) into out;
  return out;
end $$;
revoke all on function public.admin_metrics(int) from public, anon;
grant execute on function public.admin_metrics(int) to authenticated;
