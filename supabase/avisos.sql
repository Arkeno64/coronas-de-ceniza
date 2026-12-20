-- Valdmora: avisos de turno por mail (Emiliano 2026-12-20). Lo usa la función turn-mail.
alter table public.profiles add column if not exists mail_off boolean not null default false;
create table if not exists public.mail_sent (
  game_id uuid not null,
  turn integer not null,
  faction text not null,
  user_id uuid references auth.users on delete cascade,
  at timestamptz not null default now(),
  primary key (game_id, turn, faction)
);
alter table public.mail_sent enable row level security; -- sin políticas: solo la función (service role) la usa
