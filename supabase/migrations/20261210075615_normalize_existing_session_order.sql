create schema if not exists private;
create table if not exists private.visits_session_number_backup (
  visit_id bigint primary key, patient_id bigint not null, visit_date date,
  previous_session_number integer, archived_at timestamptz not null default now()
);
insert into private.visits_session_number_backup (visit_id,patient_id,visit_date,previous_session_number)
select id,patient_id,visit_date,session_number from public.visits on conflict (visit_id) do nothing;
with ranked as (
  select id, case when attendance_status='Present'
    then row_number() over (partition by patient_id order by visit_date asc nulls last,id asc)::integer
    else null end as new_number from public.visits
)
update public.visits v set session_number=r.new_number from ranked r
where v.id=r.id and v.session_number is distinct from r.new_number;
create unique index if not exists visits_patient_session_unique
on public.visits(patient_id,session_number)
where attendance_status='Present' and session_number is not null;
