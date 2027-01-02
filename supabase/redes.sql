-- Valdmora: cola de videos para las redes (Emiliano 2026-12-25). La usa la función redes.
-- Instagram se publica solo; las filas de TikTok son el calendario de lo que se programa a mano en TikTok Studio.
create extension if not exists pg_cron;
create extension if not exists pg_net;

create table if not exists public.redes_cola (
  id uuid primary key default gen_random_uuid(),
  red text not null check (red in ('instagram', 'tiktok')),
  clip text not null,                    -- carpeta del clip en los archivos del proyecto
  texto text not null,
  portada_ms integer not null default 1200,
  cuando timestamptz not null,
  estado text not null default 'borrador' check (estado in ('borrador', 'lista', 'creando', 'publicando', 'publicada', 'error')),
  subida text default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), -- permiso de un solo uso para subir el video
  video_url text,
  contenedor text,
  media_id text,
  link text,
  error text,
  datos jsonb not null default '{}',     -- me gusta, comentarios y vistas de la última lectura
  creado timestamptz not null default now(),
  tocado timestamptz not null default now(),
  unique (red, clip)
);
create index if not exists redes_cola_turno on public.redes_cola (estado, cuando);
create table if not exists public.redes_ajustes (k text primary key, v text not null, tocado timestamptz not null default now());
insert into public.redes_ajustes (k, v) values
  ('llave', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')),
  ('activo', 'si')                       -- 'no' frena todas las publicaciones
  on conflict (k) do nothing;

-- sin políticas y sin permisos: solo la función (service role) entra
alter table public.redes_cola enable row level security;
alter table public.redes_ajustes enable row level security;
revoke all on public.redes_cola, public.redes_ajustes from anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('redes', 'redes', true, 52428800, array['video/mp4']) on conflict (id) do nothing;

create or replace function public.redes_llamar(que text) returns void
  language sql security definer set search_path = '' as $$
  select net.http_post(
    url := 'https://dloylftqbuwdsntinblf.supabase.co/functions/v1/redes?a=' || que,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-redes', (select v from public.redes_ajustes where k = 'llave')),
    body := '{}'::jsonb, timeout_milliseconds := 60000) $$;
revoke all on function public.redes_llamar(text) from public, anon, authenticated;

select cron.schedule('redes-publicar', '*/5 * * * *', $$ select public.redes_llamar('publicar') $$);
select cron.schedule('redes-datos', '17 9 * * *', $$ select public.redes_llamar('datos') $$);
