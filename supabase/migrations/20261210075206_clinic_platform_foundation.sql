-- Existing clinic foundation extension. Additive only; legacy patient, visit, payment and profile rows remain.
create sequence if not exists public.patient_code_seq;

do $$
declare v_max bigint;
begin
  select max((substring(patient_code from '^K([0-9]+)$'))::bigint)
    into v_max from public.patients where patient_code ~ '^K[0-9]+$';
  if v_max is null then perform setval('public.patient_code_seq', 1, false);
  else perform setval('public.patient_code_seq', v_max, true); end if;
end $$;

create or replace function public.next_patient_code()
returns text language sql volatile set search_path = public, pg_temp
as $$ select 'K' || lpad(nextval('public.patient_code_seq')::text, 3, '0'); $$;

create or replace function public.assign_patient_code()
returns trigger language plpgsql set search_path = public, pg_temp
as $$
begin
  if new.patient_code is null or btrim(new.patient_code) = '' then
    new.patient_code := public.next_patient_code();
  end if;
  return new;
end;
$$;
drop trigger if exists patients_assign_code on public.patients;
create trigger patients_assign_code before insert on public.patients
for each row execute function public.assign_patient_code();

create or replace function public.renumber_patient_sessions()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
declare v_patient_id bigint;
begin
  if tg_op = 'UPDATE' and old.patient_id is distinct from new.patient_id then
    perform 1 from public.patients where id = old.patient_id for update;
    update public.visits v set session_number = case when v.attendance_status = 'Present' then ranked.rn else null end
    from (
      select id, row_number() over (order by visit_date asc nulls last, id asc)::integer as rn
      from public.visits where patient_id = old.patient_id and attendance_status = 'Present'
    ) ranked
    where v.id = ranked.id and v.session_number is distinct from ranked.rn;
  end if;
  v_patient_id := new.patient_id;
  perform 1 from public.patients where id = v_patient_id for update;
  update public.visits v set session_number = case when v.attendance_status = 'Present' then ranked.rn else null end
  from (
    select id, row_number() over (order by visit_date asc nulls last, id asc)::integer as rn
    from public.visits where patient_id = v_patient_id and attendance_status = 'Present'
  ) ranked
  where v.id = ranked.id and v.session_number is distinct from ranked.rn;
  return new;
end;
$$;
drop trigger if exists visits_renumber_sessions on public.visits;
create trigger visits_renumber_sessions after insert or update of patient_id, visit_date, attendance_status on public.visits
for each row execute function public.renumber_patient_sessions();

create table if not exists public.home_visits (
  id bigint generated always as identity primary key,
  patient_id bigint not null references public.patients(id) on delete restrict,
  visit_date date not null default current_date,
  scheduled_at timestamptz,
  status text not null default 'Scheduled' check (status in ('Scheduled','Completed','Cancelled')),
  treatment text, fee numeric(12,2) not null default 0 check (fee >= 0), notes text,
  assigned_to uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.payments add column if not exists home_visit_id bigint references public.home_visits(id) on delete set null;
alter table public.payments add column if not exists payment_category text not null default 'clinic'
  check (payment_category in ('clinic','home_visit'));

create table if not exists public.appointments (
  id bigint generated always as identity primary key,
  patient_id bigint references public.patients(id) on delete set null,
  patient_name text not null, phone text, appointment_at timestamptz not null,
  duration_minutes integer not null default 30 check (duration_minutes between 5 and 240),
  status text not null default 'Scheduled' check (status in ('Scheduled','Confirmed','Completed','Cancelled','No Show')),
  reason text, notes text, created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists public.exercise_library (
  id bigint generated always as identity primary key,
  diagnosis text not null, rehab_phase text not null default 'Initial',
  title_hi text not null, instructions_hi text not null, purpose_hi text,
  starting_position_hi text, repetitions text, duration text, precautions_hi text,
  media_path text, video_quality text not null default '720p' check (video_quality in ('480p','720p','1080p')),
  is_published boolean not null default false, created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.patient_portal_access (
  id uuid primary key default gen_random_uuid(), patient_id bigint not null references public.patients(id) on delete cascade,
  token_hash text not null unique, expires_at timestamptz not null,
  max_views integer not null default 20 check (max_views between 1 and 500),
  view_count integer not null default 0 check (view_count >= 0), device_hash text,
  revoked_at timestamptz, last_accessed_at timestamptz,
  created_by uuid references auth.users(id) on delete set null, created_at timestamptz not null default now()
);
create table if not exists public.patient_portal_access_logs (
  id bigint generated always as identity primary key,
  portal_access_id uuid references public.patient_portal_access(id) on delete set null,
  patient_id bigint references public.patients(id) on delete set null,
  event_type text not null, device_hash text, ip_hash text, user_agent text,
  created_at timestamptz not null default now()
);
create table if not exists public.audit_logs (
  id bigint generated always as identity primary key, actor_user_id uuid references auth.users(id) on delete set null,
  action text not null, entity text not null, record_id text, metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table if not exists public.clinic_settings (
  setting_key text primary key, setting_value jsonb not null,
  updated_by uuid references auth.users(id) on delete set null, updated_at timestamptz not null default now()
);

create index if not exists visits_patient_date_idx on public.visits(patient_id, visit_date, id);
create index if not exists payments_patient_date_idx on public.payments(patient_id, payment_date);
create index if not exists payments_visit_idx on public.payments(visit_id);
create index if not exists payments_package_idx on public.payments(package_id);
create index if not exists payments_home_visit_idx on public.payments(home_visit_id);
create index if not exists packages_patient_idx on public.packages(patient_id);
create index if not exists home_visits_patient_date_idx on public.home_visits(patient_id, visit_date);
create index if not exists appointments_date_idx on public.appointments(appointment_at);
create index if not exists exercise_library_diagnosis_phase_idx on public.exercise_library(diagnosis, rehab_phase);
create index if not exists portal_access_patient_idx on public.patient_portal_access(patient_id, expires_at);
create index if not exists portal_access_logs_patient_idx on public.patient_portal_access_logs(patient_id, created_at desc);

drop policy if exists "Authenticated users can insert visits" on public.visits;
create policy "Visits insert owner staff" on public.visits for insert to authenticated
with check (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')));
drop policy if exists "Authenticated users can insert payments" on public.payments;
drop policy if exists "Patients insert policy" on public.payments;
drop policy if exists "Payments insert authenticated" on public.payments;
create policy "Payments insert owner staff" on public.payments for insert to authenticated
with check (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')));

drop policy if exists "View own profile" on public.user_profiles;
drop policy if exists "Users can view own profile" on public.user_profiles;
create policy "Users view own profile" on public.user_profiles for select to authenticated using (user_id=(select auth.uid()));

create policy "Packages select owner staff" on public.packages for select to authenticated
using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')));
create policy "Packages insert owner staff" on public.packages for insert to authenticated
with check (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')));
create policy "Packages update owner staff" on public.packages for update to authenticated
using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')))
with check (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')));
create policy "Packages delete owner only" on public.packages for delete to authenticated
using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner'));

alter table public.home_visits enable row level security;
alter table public.appointments enable row level security;
alter table public.exercise_library enable row level security;
alter table public.patient_portal_access enable row level security;
alter table public.patient_portal_access_logs enable row level security;
alter table public.audit_logs enable row level security;
alter table public.clinic_settings enable row level security;

create policy "Home visits select owner staff" on public.home_visits for select to authenticated using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')));
create policy "Home visits insert owner staff" on public.home_visits for insert to authenticated with check (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')));
create policy "Home visits update owner staff" on public.home_visits for update to authenticated using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff'))) with check (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')));
create policy "Home visits delete owner only" on public.home_visits for delete to authenticated using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner'));

create policy "Appointments select owner staff" on public.appointments for select to authenticated using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')));
create policy "Appointments insert owner staff" on public.appointments for insert to authenticated with check (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')));
create policy "Appointments update owner staff" on public.appointments for update to authenticated using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff'))) with check (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')));
create policy "Appointments delete owner only" on public.appointments for delete to authenticated using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner'));

create policy "Exercises select published or staff" on public.exercise_library for select to authenticated using (is_published or exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')));
create policy "Exercises insert owner only" on public.exercise_library for insert to authenticated with check (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner'));
create policy "Exercises update owner only" on public.exercise_library for update to authenticated using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner')) with check (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner'));
create policy "Exercises delete owner only" on public.exercise_library for delete to authenticated using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner'));

create policy "Portal access select owner staff" on public.patient_portal_access for select to authenticated using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')));
create policy "Portal access insert owner only" on public.patient_portal_access for insert to authenticated with check (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner'));
create policy "Portal access update owner only" on public.patient_portal_access for update to authenticated using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner')) with check (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner'));
create policy "Portal logs select owner only" on public.patient_portal_access_logs for select to authenticated using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner'));
create policy "Audit logs select owner only" on public.audit_logs for select to authenticated using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner'));
create policy "Clinic settings select owner staff" on public.clinic_settings for select to authenticated using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')));
create policy "Clinic settings write owner only" on public.clinic_settings for all to authenticated using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner')) with check (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner'));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('rehab-media','rehab-media',false,524288000,array['image/jpeg','image/png','image/webp','video/mp4','video/webm'])
on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
create policy "Clinic staff read rehab media" on storage.objects for select to authenticated
using (bucket_id='rehab-media' and exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')));
create policy "Clinic staff upload rehab media" on storage.objects for insert to authenticated
with check (bucket_id='rehab-media' and exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner'));
create policy "Clinic owner update rehab media" on storage.objects for update to authenticated
using (bucket_id='rehab-media' and exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner'))
with check (bucket_id='rehab-media' and exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner'));
create policy "Clinic owner delete rehab media" on storage.objects for delete to authenticated
using (bucket_id='rehab-media' and exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner'));
