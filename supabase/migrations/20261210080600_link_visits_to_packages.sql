alter table public.visits
  add column if not exists package_id bigint references public.packages(id) on delete set null;
create index if not exists visits_package_idx on public.visits(package_id);

create or replace function public.sync_package_completed_sessions()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
declare v_old_package bigint; v_new_package bigint;
begin
  if tg_op <> 'INSERT' then v_old_package := old.package_id; end if;
  if tg_op <> 'DELETE' then v_new_package := new.package_id; end if;
  if v_old_package is not null then
    update public.packages p
       set completed_sessions = (select count(*)::integer from public.visits v where v.package_id=v_old_package and v.attendance_status='Present')
     where p.id=v_old_package;
  end if;
  if v_new_package is not null and v_new_package is distinct from v_old_package then
    update public.packages p
       set completed_sessions = (select count(*)::integer from public.visits v where v.package_id=v_new_package and v.attendance_status='Present')
     where p.id=v_new_package;
  elsif v_new_package is not null and tg_op='INSERT' then
    update public.packages p
       set completed_sessions = (select count(*)::integer from public.visits v where v.package_id=v_new_package and v.attendance_status='Present')
     where p.id=v_new_package;
  end if;
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$$;
revoke all on function public.sync_package_completed_sessions() from public, anon, authenticated;
drop trigger if exists visits_sync_package_sessions on public.visits;
create trigger visits_sync_package_sessions
after insert or update of package_id, attendance_status or delete on public.visits
for each row execute function public.sync_package_completed_sessions();
