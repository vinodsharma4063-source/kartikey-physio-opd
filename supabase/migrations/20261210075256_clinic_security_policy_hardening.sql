revoke all on function public.renumber_patient_sessions() from public, anon, authenticated;
grant execute on function public.renumber_patient_sessions() to postgres;

drop policy if exists "Visits delete owner staff" on public.visits;
create policy "Visits delete owner staff" on public.visits for delete to authenticated
using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')));
drop policy if exists "Visits select policy" on public.visits;
create policy "Visits select policy" on public.visits for select to authenticated
using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')));
drop policy if exists "Visits update owner staff" on public.visits;
create policy "Visits update owner staff" on public.visits for update to authenticated
using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')))
with check (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role in ('owner','staff')));

drop policy if exists "Clinic settings write owner only" on public.clinic_settings;
create policy "Clinic settings insert owner only" on public.clinic_settings for insert to authenticated
with check (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner'));
create policy "Clinic settings update owner only" on public.clinic_settings for update to authenticated
using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner'))
with check (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner'));
create policy "Clinic settings delete owner only" on public.clinic_settings for delete to authenticated
using (exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.role='owner'));
