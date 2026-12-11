-- Automatically allocate newly recorded linked payments atomically.
-- Unlinked/advance payments remain unapplied and visible as unallocated credit.
create or replace function public.allocate_linked_payment_after_insert()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if new.visit_id is not null then
    insert into public.payment_allocations(payment_id, patient_id, allocation_type, visit_id, amount, notes)
    values (new.id, new.patient_id, 'visit', new.visit_id, new.amount, 'Automatic allocation from linked payment');
  elsif new.package_id is not null then
    insert into public.payment_allocations(payment_id, patient_id, allocation_type, package_id, amount, notes)
    values (new.id, new.patient_id, 'package', new.package_id, new.amount, 'Automatic allocation from linked payment');
  elsif new.home_visit_id is not null then
    insert into public.payment_allocations(payment_id, patient_id, allocation_type, home_visit_id, amount, notes)
    values (new.id, new.patient_id, 'home_visit', new.home_visit_id, new.amount, 'Automatic allocation from linked payment');
  end if;
  return new;
end;
$$;
revoke all on function public.allocate_linked_payment_after_insert() from public, anon, authenticated;
drop trigger if exists payments_auto_allocate_linked on public.payments;
create trigger payments_auto_allocate_linked
after insert on public.payments
for each row execute function public.allocate_linked_payment_after_insert();
