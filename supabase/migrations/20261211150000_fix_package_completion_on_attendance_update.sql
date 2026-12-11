-- Recalculate package completion whenever attendance changes, including updates
-- where the visit remains attached to the same package.
create or replace function public.sync_package_completed_sessions()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_old_package bigint;
  v_new_package bigint;
begin
  if tg_op <> 'INSERT' then
    v_old_package := old.package_id;
  end if;
  if tg_op <> 'DELETE' then
    v_new_package := new.package_id;
  end if;

  if v_old_package is not null then
    update public.packages
       set completed_sessions = (
         select count(*)::integer
           from public.visits
          where package_id = v_old_package
            and attendance_status = 'Present'
       )
     where id = v_old_package;
  end if;

  if v_new_package is not null and v_new_package is distinct from v_old_package then
    update public.packages
       set completed_sessions = (
         select count(*)::integer
           from public.visits
          where package_id = v_new_package
            and attendance_status = 'Present'
       )
     where id = v_new_package;
  elsif v_new_package is not null and tg_op = 'INSERT' then
    update public.packages
       set completed_sessions = (
         select count(*)::integer
           from public.visits
          where package_id = v_new_package
            and attendance_status = 'Present'
       )
     where id = v_new_package;
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

revoke all on function public.sync_package_completed_sessions() from public, anon, authenticated;
