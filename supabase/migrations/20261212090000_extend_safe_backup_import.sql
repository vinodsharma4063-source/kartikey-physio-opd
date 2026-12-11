-- Extend safe atomic restore to include the payment allocation ledger and patient exercise assignments.
-- Older version-1 backups remain compatible: missing new sections are treated as empty arrays.
-- Keep visit rows ordered chronologically while restoring so the legacy
-- renumber trigger never has to shift existing session numbers during import.
create or replace function public.import_clinic_backup(p_data jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_result jsonb;
  v_max_patient_code bigint;
begin
  if v_user_id is null or not exists (
    select 1 from public.user_profiles
     where user_id = v_user_id and role = 'owner'
  ) then
    raise exception 'Only the authenticated clinic owner can import a backup.';
  end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' then
    raise exception 'Backup data must be a JSON object.';
  end if;
  if exists(select 1 from public.patients)
     or exists(select 1 from public.visits)
     or exists(select 1 from public.payments)
     or exists(select 1 from public.packages)
     or exists(select 1 from public.home_visits)
     or exists(select 1 from public.appointments)
     or exists(select 1 from public.exercise_library)
     or exists(select 1 from public.clinic_settings)
     or exists(select 1 from public.payment_allocations)
     or exists(select 1 from public.patient_exercise_assignments) then
    raise exception 'Import is allowed only when all clinic data tables are empty. No records were changed.';
  end if;

  insert into public.patients (id, patient_code, full_name, phone, age, gender, address, diagnosis, medical_history, created_at)
  overriding system value
  select x.id, x.patient_code, x.full_name, x.phone, x.age, x.gender, x.address, x.diagnosis, x.medical_history, x.created_at
  from jsonb_to_recordset(coalesce(p_data->'patients','[]'::jsonb)) as x(
    id bigint, patient_code text, full_name text, phone text, age integer, gender text,
    address text, diagnosis text, medical_history text, created_at timestamptz
  ) order by x.id;

  insert into public.packages (id, patient_id, package_name, total_sessions, completed_sessions, package_amount, start_date, created_at)
  overriding system value
  select x.id, x.patient_id, x.package_name, x.total_sessions, x.completed_sessions, x.package_amount, x.start_date, x.created_at
  from jsonb_to_recordset(coalesce(p_data->'packages','[]'::jsonb)) as x(
    id bigint, patient_id bigint, package_name text, total_sessions integer,
    completed_sessions integer, package_amount numeric(12,2), start_date date, created_at timestamptz
  ) order by x.id;

  insert into public.visits (id, patient_id, package_id, visit_date, session_number, attendance_status, treatment, fee, notes, created_at)
  overriding system value
  select x.id, x.patient_id, x.package_id, x.visit_date, x.session_number, x.attendance_status, x.treatment, x.fee, x.notes, x.created_at
  from jsonb_to_recordset(coalesce(p_data->'visits','[]'::jsonb)) as x(
    id bigint, patient_id bigint, package_id bigint, visit_date date, session_number integer,
    attendance_status text, treatment text, fee numeric(12,2), notes text, created_at timestamptz
  ) order by x.patient_id, x.visit_date asc nulls last, x.id;

  insert into public.home_visits (id, patient_id, visit_date, scheduled_at, status, treatment, fee, notes, assigned_to, created_at)
  overriding system value
  select x.id, x.patient_id, x.visit_date, x.scheduled_at, x.status, x.treatment, x.fee, x.notes, v_user_id, x.created_at
  from jsonb_to_recordset(coalesce(p_data->'home_visits','[]'::jsonb)) as x(
    id bigint, patient_id bigint, visit_date date, scheduled_at timestamptz, status text,
    treatment text, fee numeric(12,2), notes text, assigned_to uuid, created_at timestamptz
  ) order by x.id;

  insert into public.appointments (id, patient_id, patient_name, phone, appointment_at, duration_minutes, status, reason, notes, created_by, created_at)
  overriding system value
  select x.id, x.patient_id, x.patient_name, x.phone, x.appointment_at, x.duration_minutes, x.status, x.reason, x.notes, v_user_id, x.created_at
  from jsonb_to_recordset(coalesce(p_data->'appointments','[]'::jsonb)) as x(
    id bigint, patient_id bigint, patient_name text, phone text, appointment_at timestamptz,
    duration_minutes integer, status text, reason text, notes text, created_by uuid, created_at timestamptz
  ) order by x.id;

  insert into public.exercise_library (id, diagnosis, rehab_phase, title_hi, instructions_hi, purpose_hi, starting_position_hi, repetitions, duration, precautions_hi, media_path, video_quality, is_published, created_by, created_at, updated_at)
  overriding system value
  select x.id, x.diagnosis, x.rehab_phase, x.title_hi, x.instructions_hi, x.purpose_hi, x.starting_position_hi, x.repetitions, x.duration, x.precautions_hi, x.media_path, x.video_quality, x.is_published, v_user_id, x.created_at, x.updated_at
  from jsonb_to_recordset(coalesce(p_data->'exercise_library','[]'::jsonb)) as x(
    id bigint, diagnosis text, rehab_phase text, title_hi text, instructions_hi text,
    purpose_hi text, starting_position_hi text, repetitions text, duration text,
    precautions_hi text, media_path text, video_quality text, is_published boolean,
    created_by uuid, created_at timestamptz, updated_at timestamptz
  ) order by x.id;


  insert into public.patient_exercise_assignments (id, patient_id, exercise_id, assigned_by, is_active, patient_notes_hi, created_at, updated_at)
  overriding system value
  select x.id, x.patient_id, x.exercise_id, v_user_id, x.is_active, x.patient_notes_hi, x.created_at, x.updated_at
  from jsonb_to_recordset(coalesce(p_data->'patient_exercise_assignments','[]'::jsonb)) as x(
    id bigint, patient_id bigint, exercise_id bigint, assigned_by uuid, is_active boolean,
    patient_notes_hi text, created_at timestamptz, updated_at timestamptz
  ) order by x.id;

  insert into public.payments (id, patient_id, visit_id, package_id, home_visit_id, amount, payment_method, payment_date, payment_category, notes)
  overriding system value
  select x.id, x.patient_id, x.visit_id, x.package_id, x.home_visit_id, x.amount, x.payment_method, x.payment_date, x.payment_category, x.notes
  from jsonb_to_recordset(coalesce(p_data->'payments','[]'::jsonb)) as x(
    id bigint, patient_id bigint, visit_id bigint, package_id bigint, home_visit_id bigint,
    amount numeric(12,2), payment_method text, payment_date timestamptz, payment_category text, notes text
  ) order by x.id;


  insert into public.payment_allocations (id, payment_id, patient_id, allocation_type, visit_id, package_id, home_visit_id, amount, notes, created_at)
  overriding system value
  select x.id, x.payment_id, x.patient_id, x.allocation_type, x.visit_id, x.package_id, x.home_visit_id, x.amount, x.notes, x.created_at
  from jsonb_to_recordset(coalesce(p_data->'payment_allocations','[]'::jsonb)) as x(
    id bigint, payment_id bigint, patient_id bigint, allocation_type text, visit_id bigint,
    package_id bigint, home_visit_id bigint, amount numeric(12,2), notes text, created_at timestamptz
  ) order by x.id;

  insert into public.clinic_settings (setting_key, setting_value, updated_by, updated_at)
  select x.setting_key, x.setting_value, v_user_id, x.updated_at
  from jsonb_to_recordset(coalesce(p_data->'clinic_settings','[]'::jsonb)) as x(
    setting_key text, setting_value jsonb, updated_by uuid, updated_at timestamptz
  ) order by x.setting_key;

  perform setval(pg_get_serial_sequence('public.patients','id'), coalesce((select max(id) from public.patients),1), exists(select 1 from public.patients));
  perform setval(pg_get_serial_sequence('public.packages','id'), coalesce((select max(id) from public.packages),1), exists(select 1 from public.packages));
  perform setval(pg_get_serial_sequence('public.visits','id'), coalesce((select max(id) from public.visits),1), exists(select 1 from public.visits));
  perform setval(pg_get_serial_sequence('public.home_visits','id'), coalesce((select max(id) from public.home_visits),1), exists(select 1 from public.home_visits));
  perform setval(pg_get_serial_sequence('public.appointments','id'), coalesce((select max(id) from public.appointments),1), exists(select 1 from public.appointments));
  perform setval(pg_get_serial_sequence('public.exercise_library','id'), coalesce((select max(id) from public.exercise_library),1), exists(select 1 from public.exercise_library));
  perform setval(pg_get_serial_sequence('public.payments','id'), coalesce((select max(id) from public.payments),1), exists(select 1 from public.payments));
  perform setval(pg_get_serial_sequence('public.payment_allocations','id'), coalesce((select max(id) from public.payment_allocations),1), exists(select 1 from public.payment_allocations));
  perform setval(pg_get_serial_sequence('public.patient_exercise_assignments','id'), coalesce((select max(id) from public.patient_exercise_assignments),1), exists(select 1 from public.patient_exercise_assignments));

  select max(substring(patient_code from '^K([0-9]+)$')::bigint)
    into v_max_patient_code from public.patients where patient_code ~ '^K[0-9]+$';
  if v_max_patient_code is null then
    perform setval('public.patient_code_seq', 1, false);
  else
    perform setval('public.patient_code_seq', v_max_patient_code, true);
  end if;

  select jsonb_build_object(
    'patients',(select count(*) from public.patients),
    'packages',(select count(*) from public.packages),
    'visits',(select count(*) from public.visits),
    'home_visits',(select count(*) from public.home_visits),
    'appointments',(select count(*) from public.appointments),
    'exercise_library',(select count(*) from public.exercise_library),
    'payments',(select count(*) from public.payments),
    'clinic_settings',(select count(*) from public.clinic_settings),
    'payment_allocations',(select count(*) from public.payment_allocations),
    'patient_exercise_assignments',(select count(*) from public.patient_exercise_assignments)
  ) into v_result;
  return jsonb_build_object('success',true,'counts',v_result,'message','Backup imported successfully.');
end;
$$;
