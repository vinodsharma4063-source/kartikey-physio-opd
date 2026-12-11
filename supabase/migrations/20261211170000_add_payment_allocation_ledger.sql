-- Phase 1: additive payment allocation ledger.
-- Existing payments are deliberately left untouched and remain unallocated until reviewed.
create table if not exists public.payment_allocations (
  id bigint generated always as identity primary key,
  payment_id bigint not null references public.payments(id) on delete restrict,
  patient_id bigint not null references public.patients(id) on delete restrict,
  allocation_type text not null check (allocation_type in ('visit','package','home_visit')),
  visit_id bigint references public.visits(id) on delete restrict,
  package_id bigint references public.packages(id) on delete restrict,
  home_visit_id bigint references public.home_visits(id) on delete restrict,
  amount numeric(12,2) not null check (amount > 0),
  notes text,
  created_at timestamptz not null default now(),
  constraint payment_allocations_one_target check (
    (case when visit_id is not null then 1 else 0 end) +
    (case when package_id is not null then 1 else 0 end) +
    (case when home_visit_id is not null then 1 else 0 end) = 1
  ),
  constraint payment_allocations_type_target check (
    (allocation_type = 'visit' and visit_id is not null and package_id is null and home_visit_id is null) or
    (allocation_type = 'package' and package_id is not null and visit_id is null and home_visit_id is null) or
    (allocation_type = 'home_visit' and home_visit_id is not null and visit_id is null and package_id is null)
  )
);

create index if not exists payment_allocations_payment_idx on public.payment_allocations(payment_id);
create index if not exists payment_allocations_patient_idx on public.payment_allocations(patient_id, created_at);
create index if not exists payment_allocations_visit_idx on public.payment_allocations(visit_id) where visit_id is not null;
create index if not exists payment_allocations_package_idx on public.payment_allocations(package_id) where package_id is not null;
create index if not exists payment_allocations_home_visit_idx on public.payment_allocations(home_visit_id) where home_visit_id is not null;

alter table public.payment_allocations enable row level security;
revoke all on public.payment_allocations from anon;
grant select, insert on public.payment_allocations to authenticated;
grant usage, select on sequence public.payment_allocations_id_seq to authenticated;

drop policy if exists "Payment allocations select owner staff" on public.payment_allocations;
create policy "Payment allocations select owner staff" on public.payment_allocations
for select to authenticated
using (exists (
  select 1 from public.user_profiles up
  where up.user_id = (select auth.uid()) and up.role in ('owner','staff')
));
drop policy if exists "Payment allocations insert owner staff" on public.payment_allocations;
create policy "Payment allocations insert owner staff" on public.payment_allocations
for insert to authenticated
with check (exists (
  select 1 from public.user_profiles up
  where up.user_id = (select auth.uid()) and up.role in ('owner','staff')
));

create or replace function public.validate_payment_allocation()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_payment public.payments%rowtype;
  v_target_patient bigint;
  v_target_category text;
  v_allocated numeric(12,2);
begin
  select * into v_payment
  from public.payments
  where id = new.payment_id
  for update;

  if not found then
    raise exception 'Payment not found.';
  end if;
  if new.patient_id <> v_payment.patient_id then
    raise exception 'Allocation patient must match the payment patient.';
  end if;

  if new.allocation_type = 'visit' then
    select patient_id into v_target_patient from public.visits where id = new.visit_id;
    v_target_category := 'clinic';
  elsif new.allocation_type = 'package' then
    select patient_id into v_target_patient from public.packages where id = new.package_id;
    v_target_category := 'clinic';
  else
    select patient_id into v_target_patient from public.home_visits where id = new.home_visit_id;
    v_target_category := 'home_visit';
  end if;

  if v_target_patient is null or v_target_patient <> new.patient_id then
    raise exception 'Allocation target must belong to the selected patient.';
  end if;
  if coalesce(v_payment.payment_category, 'clinic') <> v_target_category then
    raise exception 'Allocation category does not match the payment category.';
  end if;

  select coalesce(sum(amount), 0) into v_allocated
  from public.payment_allocations
  where payment_id = new.payment_id
    and (tg_op = 'INSERT' or id <> new.id);

  if v_allocated + new.amount > v_payment.amount then
    raise exception 'Total allocations cannot exceed the payment amount.';
  end if;
  return new;
end;
$$;

drop trigger if exists payment_allocations_validate on public.payment_allocations;
create trigger payment_allocations_validate
before insert or update on public.payment_allocations
for each row execute function public.validate_payment_allocation();

revoke all on function public.validate_payment_allocation() from public, anon, authenticated;
