-- =====================================================================
-- Josefitness - Esquema de base de datos (Supabase / Postgres)
-- Ejecutá este script completo en el SQL Editor de tu proyecto Supabase.
-- =====================================================================

-- Extensión para generar UUIDs
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Clientes
-- ---------------------------------------------------------------------
create table if not exists public.clients (
  id          uuid primary key default gen_random_uuid(),
  dni         text not null unique,
  nombre      text not null,
  telefono    text,
  notas       text,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Planes (un cliente puede tener varios; el cliente ve el "activo")
-- ---------------------------------------------------------------------
create table if not exists public.plans (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references public.clients(id) on delete cascade,
  titulo      text not null default 'Plan de entrenamiento',
  activo      boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists plans_client_id_idx on public.plans(client_id);

-- ---------------------------------------------------------------------
-- Días del plan (ej. "Día 1 - Pecho y tríceps")
-- ---------------------------------------------------------------------
create table if not exists public.plan_days (
  id        uuid primary key default gen_random_uuid(),
  plan_id   uuid not null references public.plans(id) on delete cascade,
  titulo    text not null,
  orden     integer not null default 0
);

create index if not exists plan_days_plan_id_idx on public.plan_days(plan_id);

-- ---------------------------------------------------------------------
-- Ejercicios dentro de cada día
-- ---------------------------------------------------------------------
create table if not exists public.exercises (
  id            uuid primary key default gen_random_uuid(),
  day_id        uuid not null references public.plan_days(id) on delete cascade,
  nombre        text not null,
  series        text,
  repeticiones  text,
  peso          text,
  descanso      text,
  notas         text,
  orden         integer not null default 0
);

create index if not exists exercises_day_id_idx on public.exercises(day_id);

-- ---------------------------------------------------------------------
-- Seguridad: habilitamos RLS y NO creamos políticas públicas.
-- Todo el acceso se hace desde el servidor con la service_role key,
-- que omite RLS. Así los datos no son accesibles directamente desde
-- el navegador con la anon key.
-- ---------------------------------------------------------------------
alter table public.clients   enable row level security;
alter table public.plans     enable row level security;
alter table public.plan_days enable row level security;
alter table public.exercises enable row level security;
