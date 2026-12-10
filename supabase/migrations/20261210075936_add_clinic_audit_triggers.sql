create schema if not exists private;
create or replace function private.write_clinic_audit_log()
returns trigger language plpgsql security definer set search_path = public, private, pg_temp
as $$
declare v_row jsonb; v_action text; v_id text;
begin
  if tg_op='DELETE' then v_row:=to_jsonb(old); v_action:='DELETE';
  elsif tg_op='UPDATE' then v_row:=to_jsonb(new); v_action:='UPDATE';
  else v_row:=to_jsonb(new); v_action:='INSERT'; end if;
  v_id:=coalesce(v_row->>'id',v_row->>'user_id',v_row->>'setting_key');
  insert into public.audit_logs(actor_user_id,action,entity,record_id,metadata)
  values(auth.uid(),v_action,tg_table_name,v_id,jsonb_build_object('source','database_trigger'));
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$$;
revoke all on function private.write_clinic_audit_log() from public, anon, authenticated;
drop trigger if exists patients_audit_log on public.patients;
create trigger patients_audit_log after insert or update or delete on public.patients for each row execute function private.write_clinic_audit_log();
drop trigger if exists visits_audit_log on public.visits;
create trigger visits_audit_log after insert or update or delete on public.visits for each row execute function private.write_clinic_audit_log();
drop trigger if exists payments_audit_log on public.payments;
create trigger payments_audit_log after insert or update or delete on public.payments for each row execute function private.write_clinic_audit_log();
drop trigger if exists home_visits_audit_log on public.home_visits;
create trigger home_visits_audit_log after insert or update or delete on public.home_visits for each row execute function private.write_clinic_audit_log();
drop trigger if exists appointments_audit_log on public.appointments;
create trigger appointments_audit_log after insert or update or delete on public.appointments for each row execute function private.write_clinic_audit_log();
drop trigger if exists exercise_library_audit_log on public.exercise_library;
create trigger exercise_library_audit_log after insert or update or delete on public.exercise_library for each row execute function private.write_clinic_audit_log();
