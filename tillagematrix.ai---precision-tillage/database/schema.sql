
-- =====================================================================================
-- TillageMatrix.AI - Supabase Database Schema Design & Management Queries
-- =====================================================================================

-- 1. PROFILES TABLE (Syncs with Supabase Auth)
-- Stores researcher information and links to the auth.users table.
create table public.profiles (
  id uuid references auth.users not null primary key,
  email text,
  full_name text,
  organization text,
  role text default 'researcher',
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS: Profiles
alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone."
  on public.profiles for select
  using ( true );

create policy "Users can insert their own profile."
  on public.profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile."
  on public.profiles for update
  using ( auth.uid() = id );

-- 2. SIMULATIONS TABLE
-- Stores simulation runs, parameters, and results (TimeSeries) as JSONB.
create table public.simulations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) not null,
  tillage_type text not null,
  soil_type text not null,
  residue_mgmt text not null,
  parameters jsonb not null, -- Stores full SimulationParams
  results jsonb not null,    -- Stores SimulationResult (timeSeries, metrics)
  is_archived boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS: Simulations
alter table public.simulations enable row level security;

create policy "Users can view own simulations"
  on public.simulations for select
  using ( auth.uid() = user_id );

create policy "Users can create simulations"
  on public.simulations for insert
  with check ( auth.uid() = user_id );

create policy "Users can update own simulations"
  on public.simulations for update
  using ( auth.uid() = user_id );

-- 3. FIELDS TABLE (GIS)
-- Stores field boundaries and sensor data.
create table public.fields (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) not null,
  name text not null,
  crop text,
  area_ha numeric,
  geometry text, -- SVG path or WKT for simple storage, or use PostGIS geography type
  sensor_data jsonb, -- Stores arrays of temp, moisture, ndvi
  status text check (status in ('Healthy', 'Stress Watch', 'Critical')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS: Fields
alter table public.fields enable row level security;

create policy "Users can view own fields"
  on public.fields for select
  using ( auth.uid() = user_id );

create policy "Users can manage own fields"
  on public.fields for all
  using ( auth.uid() = user_id );

-- 4. AUDIT LOGS TABLE
-- System-wide immutable log for important actions.
create table public.audit_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id),
  action text not null,
  details text,
  status text,
  ip_address text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS: Audit Logs (View only for owner, Insert for system)
alter table public.audit_logs enable row level security;

create policy "Users can view own audit logs"
  on public.audit_logs for select
  using ( auth.uid() = user_id );

create policy "System insert only" 
  on public.audit_logs for insert 
  with check ( auth.uid() = user_id );

-- =====================================================================================
-- MANAGEMENT QUERIES (Data Retrieval & Administration)
-- =====================================================================================

-- QUERY A: Dashboard Analytics (Total Carbon Sequestration by User)
-- Calculates the total net carbon sequestration across all non-archived simulations.
/*
SELECT 
  count(*) as total_runs,
  sum((results->'aggregateMetrics'->>'netCarbonSequestration')::numeric) as total_carbon_delta
FROM public.simulations
WHERE user_id = auth.uid() 
AND is_archived = false;
*/

-- QUERY B: Field Status Monitor
-- Retrieve all fields currently under 'Stress Watch' or 'Critical' status.
/*
SELECT id, name, crop, status, sensor_data->'moisture' as moisture_history
FROM public.fields
WHERE user_id = auth.uid()
AND status IN ('Stress Watch', 'Critical')
ORDER BY created_at DESC;
*/

-- QUERY C: Simulation History Export
-- Fetch simulation parameters for CSV export
/*
SELECT 
  created_at,
  tillage_type,
  soil_type,
  results->'aggregateMetrics'->>'totalYield' as yield_kg,
  results->'aggregateMetrics'->>'netCarbonSequestration' as carbon_t_ha
FROM public.simulations
WHERE user_id = auth.uid()
ORDER BY created_at DESC
LIMIT 50;
*/

-- QUERY D: Clean Up (Admin)
-- Archive simulations older than 1 year
/*
UPDATE public.simulations
SET is_archived = true
WHERE created_at < NOW() - INTERVAL '1 year'
AND is_archived = false;
*/

-- =====================================================================================
-- TRIGGER FOR NEW USER PROFILE
-- Automatically creates a profile entry when a new user signs up via Supabase Auth
-- =====================================================================================

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

