create or replace function public.assign_patient_code()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if new.patient_code is null or btrim(new.patient_code) = '' then new.patient_code := public.next_patient_code(); end if;
  return new;
end;
$$;
revoke all on function public.next_patient_code() from public, anon, authenticated;
grant execute on function public.next_patient_code() to postgres;
revoke all on function public.assign_patient_code() from public, anon, authenticated;
grant execute on function public.assign_patient_code() to postgres;
