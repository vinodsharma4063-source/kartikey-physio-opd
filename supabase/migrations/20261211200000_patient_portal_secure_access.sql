alter table public.patient_portal_access
  add column if not exists otp_hash text,
  add column if not exists otp_expires_at timestamptz,
  add column if not exists otp_attempts integer not null default 0,
  add column if not exists otp_consumed_at timestamptz;

create index if not exists patient_portal_access_active_token_idx
  on public.patient_portal_access(token_hash) where revoked_at is null;

create or replace function public.redeem_patient_portal_access(
  p_token_hash text, p_otp_hash text, p_device_hash text, p_user_agent text default null
) returns jsonb language plpgsql security definer set search_path=pg_catalog,public as $$
declare
  v_access public.patient_portal_access%rowtype;
  v_patient jsonb;
  v_exercises jsonb;
begin
  if length(coalesce(p_token_hash,''))<>64 or length(coalesce(p_device_hash,''))<>64 then
    return jsonb_build_object('ok',false,'message','लिंक या डिवाइस मान्य नहीं है।');
  end if;
  select * into v_access from public.patient_portal_access where token_hash=p_token_hash for update;
  if not found or v_access.revoked_at is not null or v_access.expires_at<=now() or v_access.view_count>=v_access.max_views then
    return jsonb_build_object('ok',false,'message','लिंक समाप्त या निष्क्रिय हो चुका है।');
  end if;
  if v_access.device_hash is null then
    if v_access.otp_consumed_at is not null or v_access.otp_hash is null or v_access.otp_expires_at is null or v_access.otp_expires_at<=now() or v_access.otp_attempts>=5 then
      return jsonb_build_object('ok',false,'message','OTP समाप्त है या प्रयास सीमा पूरी हो गई है।');
    end if;
    if p_otp_hash is null or p_otp_hash<>v_access.otp_hash then
      update public.patient_portal_access set otp_attempts=otp_attempts+1 where id=v_access.id;
      insert into public.patient_portal_access_logs(portal_access_id,patient_id,event_type,device_hash,user_agent)
      values(v_access.id,v_access.patient_id,'otp_failed',p_device_hash,left(coalesce(p_user_agent,''),300));
      return jsonb_build_object('ok',false,'message','OTP सही नहीं है।');
    end if;
    update public.patient_portal_access set device_hash=p_device_hash,otp_consumed_at=now(),last_accessed_at=now(),view_count=view_count+1 where id=v_access.id;
  else
    if v_access.device_hash<>p_device_hash then
      insert into public.patient_portal_access_logs(portal_access_id,patient_id,event_type,device_hash,user_agent)
      values(v_access.id,v_access.patient_id,'device_rejected',p_device_hash,left(coalesce(p_user_agent,''),300));
      return jsonb_build_object('ok',false,'message','यह लिंक दूसरे डिवाइस से bind है। क्लिनिक से नया लिंक लें।');
    end if;
    update public.patient_portal_access set last_accessed_at=now(),view_count=view_count+1 where id=v_access.id;
  end if;
  select jsonb_build_object('id',p.id,'name',p.full_name,'patient_code',p.patient_code) into v_patient
    from public.patients p where p.id=v_access.patient_id;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',e.id,'title_hi',e.title_hi,'diagnosis',e.diagnosis,'rehab_phase',e.rehab_phase,
    'instructions_hi',e.instructions_hi,'purpose_hi',e.purpose_hi,'starting_position_hi',e.starting_position_hi,
    'repetitions',e.repetitions,'duration',e.duration,'precautions_hi',e.precautions_hi,
    'patient_notes_hi',a.patient_notes_hi,'media_path',e.media_path
  ) order by e.diagnosis,e.title_hi),'[]'::jsonb)
  into v_exercises from public.patient_exercise_assignments a
  join public.exercise_library e on e.id=a.exercise_id and e.is_published=true
  where a.patient_id=v_access.patient_id and a.is_active=true;
  insert into public.patient_portal_access_logs(portal_access_id,patient_id,event_type,device_hash,user_agent)
    values(v_access.id,v_access.patient_id,'portal_view',p_device_hash,left(coalesce(p_user_agent,''),300));
  return jsonb_build_object('ok',true,'patient',v_patient,'exercises',v_exercises);
end;
$$;

revoke all on function public.redeem_patient_portal_access(text,text,text,text) from public,anon,authenticated;
grant execute on function public.redeem_patient_portal_access(text,text,text,text) to service_role;

drop policy if exists "Portal access insert owner staff" on public.patient_portal_access;
create policy "Portal access insert owner staff" on public.patient_portal_access
for insert to authenticated
with check (exists(select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')));
drop policy if exists "Portal access update owner staff" on public.patient_portal_access;
create policy "Portal access update owner staff" on public.patient_portal_access
for update to authenticated
using (exists(select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')))
with check (exists(select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')));
