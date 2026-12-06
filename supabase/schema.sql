-- Esquema de Terraformas para Supabase (PostgreSQL).
-- Ejecutar completo en Supabase → SQL Editor. Es idempotente en lo posible.
-- Principio: TODA tabla tiene seguridad por fila (RLS). Las inserciones públicas pasan por el servidor con la llave de servicio.

create extension if not exists pgcrypto;

-- Usuarios internos y su rol ---------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null default '',
  rol text not null default 'asesor' check (rol in ('admin', 'asesor', 'editor')),
  created_at timestamptz not null default now()
);

create or replace function public.mi_rol() returns text
language sql stable security definer set search_path = public as $$
  select rol from public.profiles where id = auth.uid()
$$;

-- Prospectos ----------------------------------------------------------------
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  nombre text not null check (char_length(nombre) between 2 and 80),
  celular text not null check (celular ~ '^3[0-9]{9}$'),
  correo text check (correo is null or char_length(correo) <= 120),
  tipo text not null check (tipo in ('asesoria','espacio','interior','remodelacion','comercial','obra','reparacion','tramites')),
  area numeric not null check (area > 0 and area <= 20000),
  ciudad text not null check (char_length(ciudad) <= 60),
  plazo text not null check (plazo in ('1m','3m','6m','sin')),
  inmueble text not null check (inmueble in ('propio','compra','arriendo')),
  presupuesto text not null,
  acabado smallint not null default 1 check (acabado between 0 and 2),
  estilo text,
  referencia text,
  pidio_visita boolean not null default false,
  consentimiento_datos boolean not null check (consentimiento_datos),
  consentimiento_marketing boolean not null default false,
  politica_version text not null,
  puntaje smallint not null,
  segmento char(1) not null check (segmento in ('A','B','C','D')),
  desglose jsonb not null,
  valor_estimado numeric,
  etapa text not null default 'Nuevo' check (etapa in ('Nuevo','Calificado','Diagnóstico','Cotización','Negociación','Ganado','Perdido')),
  motivo_perdida text check (motivo_perdida is null or motivo_perdida in ('precio','tiempo','competencia','sin respuesta','fuera de alcance')),
  asesor_id uuid references public.profiles (id),
  fuente text,
  utm jsonb,
  constraint perdido_con_motivo check (etapa <> 'Perdido' or motivo_perdida is not null)
);
create index if not exists leads_bandeja on public.leads (etapa, puntaje desc, created_at desc);
create index if not exists leads_asesor on public.leads (asesor_id);

-- Portafolio ----------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  titulo text not null,
  tipo text not null,
  estilo text not null,
  ciudad text not null,
  area numeric not null,
  rango_inversion text not null,
  descripcion text not null default '',
  materiales text not null default '',
  imagen_antes text,
  imagen_despues text,
  publicado boolean not null default false,
  created_at timestamptz not null default now()
);

-- Uso de IA y auditoría (solo el servidor escribe) ----------------------------
create table if not exists public.ai_generations (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  ip_hash text not null,
  estilo text,
  proveedor text not null,
  costo_usd numeric not null default 0,
  ok boolean not null
);
create index if not exists ai_ip_dia on public.ai_generations (ip_hash, created_at desc);

create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  actor uuid,
  accion text not null,
  entidad text not null,
  entidad_id text,
  detalle jsonb
);

-- Seguridad por fila ----------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.leads enable row level security;
alter table public.projects enable row level security;
alter table public.ai_generations enable row level security;
alter table public.audit_log enable row level security;

-- Permisos explícitos: el esquema funciona aunque el proyecto se cree sin "Conceder acceso API a nuevas tablas".
-- Las políticas RLS de abajo siguen decidiendo qué filas ve cada quien.
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant select, insert, update, delete on public.profiles, public.leads, public.projects to authenticated;
grant select on public.audit_log to authenticated;
grant select on public.projects to anon;
grant execute on function public.mi_rol() to anon, authenticated;

drop policy if exists "perfil propio" on public.profiles;
create policy "perfil propio" on public.profiles for select to authenticated using (id = auth.uid() or public.mi_rol() = 'admin');
drop policy if exists "admin gestiona perfiles" on public.profiles;
create policy "admin gestiona perfiles" on public.profiles for all to authenticated using (public.mi_rol() = 'admin') with check (public.mi_rol() = 'admin');

-- Prospectos: el admin ve todo; el asesor ve los suyos y los que no tienen asesor. Nadie anónimo los ve.
drop policy if exists "ver prospectos" on public.leads;
create policy "ver prospectos" on public.leads for select to authenticated
  using (public.mi_rol() = 'admin' or (public.mi_rol() = 'asesor' and (asesor_id = auth.uid() or asesor_id is null)));
drop policy if exists "actualizar prospectos" on public.leads;
create policy "actualizar prospectos" on public.leads for update to authenticated
  using (public.mi_rol() = 'admin' or (public.mi_rol() = 'asesor' and (asesor_id = auth.uid() or asesor_id is null)))
  with check (public.mi_rol() = 'admin' or (public.mi_rol() = 'asesor' and (asesor_id = auth.uid() or asesor_id is null)));

-- Portafolio: público solo lo publicado; editores y admin gestionan.
drop policy if exists "portafolio publico" on public.projects;
create policy "portafolio publico" on public.projects for select to anon, authenticated using (publicado or public.mi_rol() in ('admin','editor'));
drop policy if exists "editores gestionan portafolio" on public.projects;
create policy "editores gestionan portafolio" on public.projects for all to authenticated
  using (public.mi_rol() in ('admin','editor')) with check (public.mi_rol() in ('admin','editor'));

drop policy if exists "admin lee auditoria" on public.audit_log;
create policy "admin lee auditoria" on public.audit_log for select to authenticated using (public.mi_rol() = 'admin');
-- ai_generations no tiene políticas: solo la llave de servicio del servidor puede leer y escribir.

-- Auditoría automática de cambios en prospectos -------------------------------
create or replace function public.auditar_lead() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit_log (actor, accion, entidad, entidad_id, detalle)
  values (auth.uid(), tg_op, 'leads', new.id::text,
          jsonb_build_object('etapa_antes', old.etapa, 'etapa_despues', new.etapa, 'asesor', new.asesor_id));
  return new;
end $$;
drop trigger if exists leads_auditoria on public.leads;
create trigger leads_auditoria after update on public.leads for each row execute function public.auditar_lead();
-- La función de auditoría solo la dispara el trigger; nadie debe poder llamarla desde la API.
revoke execute on function public.auditar_lead() from public, anon, authenticated;

-- Verificación: esta consulta debe devolver cero filas. Si devuelve alguna, esa tabla está expuesta.
-- select tablename from pg_tables where schemaname = 'public' and not rowsecurity;
