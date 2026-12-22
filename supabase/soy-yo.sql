-- «Soy yo» (Emiliano 2026-12-22): marcar a mano los navegadores propios donde no se puede entrar con la cuenta
-- (itch.io, incógnito). Quedan como «Vos» y fuera de todas las métricas. Correr después de metricas.sql,
-- en-linea-origen.sql, jugador.sql e invitacion.sql. Se puede correr más de una vez.
create table if not exists public.admin_devs (
  dev text primary key check (length(dev) between 4 and 40),
  por uuid default auth.uid(),
  at timestamptz not null default now()
);
alter table public.admin_devs enable row level security; -- sin políticas: solo se llega por las funciones
revoke all on public.admin_devs from anon, authenticated;

-- todos los dispositivos de los admins: donde entraron con su cuenta y los marcados a mano.
-- Toda métrica nueva tiene que excluir esta lista
create or replace function public.mis_dev() returns table (dev text)
language sql stable set search_path = public as $$
  select e.dev from events e where e.user_id in (select user_id from admins) union select a.dev from admin_devs a
$$;
revoke all on function public.mis_dev() from public, anon, authenticated;

create or replace function public.admin_dev_set(p_dev text, p_on boolean) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'solo_admin'; end if;
  if p_on then insert into admin_devs (dev) values (p_dev) on conflict do nothing;
  else delete from admin_devs where dev = p_dev; end if;
  return p_on;
end $$;
revoke all on function public.admin_dev_set(text, boolean) from public, anon;
grant execute on function public.admin_dev_set(text, boolean) to authenticated;

-- las funciones que ya están en la base pasan a usar mis_dev(), sin tocar el resto de su código
do $do$
declare f record; d text;
begin
  for f in select oid, proname from pg_proc where pronamespace = 'public'::regnamespace
    and proname in ('admin_metrics', 'admin_online', 'admin_invite', 'admin_player') loop
    d := replace(pg_get_functiondef(f.oid), 'select distinct dev from events where user_id in (select user_id from admins)', 'select dev from mis_dev()');
    if f.proname = 'admin_player' and position('admin_devs' in d) = 0 then
      d := replace(d, '''desde'', g.at,', '''desde'', g.at, ''mano'', exists (select 1 from admin_devs where dev = p_dev),');
    end if;
    execute d;
  end loop;
end $do$;
