-- Make chronological session renumbering safe with the partial unique index.
-- The temporary NULL pass prevents transient duplicate-key conflicts when dates
-- are backdated and existing session numbers all need to shift.
create or replace function public.renumber_patient_sessions_for(p_patient_id bigint)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if p_patient_id is null then
    return;
  end if;

  perform 1 from public.patients where id = p_patient_id for update;

  update public.visits
     set session_number = null
   where patient_id = p_patient_id
     and attendance_status = 'Present'
     and session_number is not null;

  with ranked as (
    select id,
           row_number() over (order by visit_date asc nulls last, id asc)::integer as rn
      from public.visits
     where patient_id = p_patient_id
       and attendance_status = 'Present'
  )
  update public.visits v
     set session_number = ranked.rn
    from ranked
   where v.id = ranked.id
     and v.session_number is distinct from ranked.rn;

  update public.visits
     set session_number = null
   where patient_id = p_patient_id
     and attendance_status <> 'Present'
     and session_number is not null;
end;
$$;

revoke all on function public.renumber_patient_sessions_for(bigint) from public, anon, authenticated;

create or replace function public.renumber_patient_sessions()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if tg_op = 'DELETE' then
    perform public.renumber_patient_sessions_for(old.patient_id);
    return old;
  end if;

  if tg_op = 'UPDATE' and old.patient_id is distinct from new.patient_id then
    perform public.renumber_patient_sessions_for(old.patient_id);
  end if;

  perform public.renumber_patient_sessions_for(new.patient_id);
  return new;
end;
$$;

revoke all on function public.renumber_patient_sessions() from public, anon, authenticated;

drop trigger if exists visits_renumber_sessions on public.visits;
create trigger visits_renumber_sessions
after insert or delete or update of patient_id, visit_date, attendance_status
on public.visits
for each row
execute function public.renumber_patient_sessions();
