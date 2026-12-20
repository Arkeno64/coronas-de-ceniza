-- Valdmora: quién puede ver el mapa 3D en prueba (botón «Ver en 3D» del menú). Emiliano 2026-12-20.
-- Los admins siempre lo ven; el resto, solo las cuentas de la lista beta3d, que el admin maneja desde «Acceso 3D».
create table if not exists public.beta3d (
  user_id uuid primary key references auth.users on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.beta3d enable row level security;   -- sin políticas: el navegador no la lee ni la escribe directo

create or replace function public.can_3d() returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and (public.is_admin() or exists (select 1 from public.beta3d where user_id = auth.uid()));
$$;

create or replace function public.beta3d_list() returns table (user_id uuid, name text, added_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'solo_admin'; end if;
  return query select b.user_id, p.name, b.added_at from public.beta3d b left join public.profiles p on p.id = b.user_id order by b.added_at;
end $$;

-- habilita (p_on) o quita a un jugador, por apodo (p_name) o por id (p_user); devuelve el apodo
create or replace function public.beta3d_set(p_name text, p_user uuid, p_on boolean) returns text
language plpgsql security definer set search_path = public as $$
declare uid uuid; nm text; n int;
begin
  if not public.is_admin() then raise exception 'solo_admin'; end if;
  if p_user is not null then uid := p_user; select name into nm from public.profiles where id = uid;
  else
    select count(*) into n from public.profiles where lower(name) = lower(trim(p_name));
    if n = 0 then raise exception 'no_encontrado'; end if;
    if n > 1 then raise exception 'ambiguo'; end if;
    select id, name into uid, nm from public.profiles where lower(name) = lower(trim(p_name));
  end if;
  if p_on then insert into public.beta3d (user_id) values (uid) on conflict do nothing;
  else delete from public.beta3d where user_id = uid; end if;
  return coalesce(nm, uid::text);
end $$;

revoke all on function public.can_3d() from public, anon;
revoke all on function public.beta3d_list() from public, anon;
revoke all on function public.beta3d_set(text, uuid, boolean) from public, anon;
grant execute on function public.can_3d() to authenticated;
grant execute on function public.beta3d_list() to authenticated;
grant execute on function public.beta3d_set(text, uuid, boolean) to authenticated;
