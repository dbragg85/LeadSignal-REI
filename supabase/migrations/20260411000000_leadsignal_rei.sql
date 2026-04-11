-- LeadSignal REI — planned Supabase schema (run in your project when wiring backend)
-- Adjust extensions / RLS policies to your org standards.

create extension if not exists "pgcrypto";

-- Markets (MSAs / custom regions)
create table if not exists public.markets (
  id uuid primary key default gen_random_uuid(),
  city text not null,
  state text not null,
  market_name text not null,
  created_at timestamptz not null default now()
);

-- ZIP / polygon centroids
create table if not exists public.zip_areas (
  id uuid primary key default gen_random_uuid(),
  zip_code text not null,
  city text not null,
  state text not null,
  latitude double precision not null,
  longitude double precision not null,
  geojson_reference text,
  market_id uuid references public.markets (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (zip_code, state)
);

-- ACS-style metrics (one active row per ZIP revision in production; simplified here)
create table if not exists public.zip_metrics (
  id uuid primary key default gen_random_uuid(),
  zip_area_id uuid not null references public.zip_areas (id) on delete cascade,
  median_age numeric,
  median_income numeric,
  unemployment_rate numeric,
  poverty_rate numeric,
  vacancy_rate numeric,
  foreclosure_count integer,
  foreclosure_rate numeric,
  absentee_owner_rate numeric,
  tax_delinquency_rate numeric,
  code_violation_count integer,
  housing_stock_median_year integer,
  population_change_pct numeric,
  affordability_stress_score numeric,
  raw_source_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists zip_metrics_zip_area_id_idx on public.zip_metrics (zip_area_id);

-- Cached scores (or compute on read via RPC)
create table if not exists public.zip_scores (
  id uuid primary key default gen_random_uuid(),
  zip_area_id uuid not null references public.zip_areas (id) on delete cascade,
  total_score integer not null,
  distress_score integer not null,
  ownership_transition_score integer not null,
  economic_pressure_score integer not null,
  housing_condition_score integer not null,
  rationale_summary text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists zip_scores_zip_area_id_idx on public.zip_scores (zip_area_id);

-- Documentation of external sources
create table if not exists public.source_registry (
  id uuid primary key default gen_random_uuid(),
  source_name text not null,
  source_type text not null,
  access_type text not null check (access_type in ('free', 'paid', 'mixed')),
  coverage_area text not null,
  fields_supported text not null,
  update_method text not null,
  status text not null check (status in ('active', 'planned', 'optional')),
  notes text default ''
);

-- Analyst notes
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  related_zip_area_id uuid not null references public.zip_areas (id) on delete cascade,
  title text not null,
  body text not null,
  created_at timestamptz not null default now()
);

comment on table public.zip_metrics is 'Market-level aggregates; do not store individually identifiable homeowner data without proper basis.';
comment on table public.zip_scores is 'Derived screening scores; regenerate when weights/thresholds change.';
