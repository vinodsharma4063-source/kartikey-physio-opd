-- Defense in depth: anonymous clients should not have table-level privileges
-- on clinic records. Authenticated access remains governed by existing RLS policies.
revoke all privileges on table
  public.patients,
  public.user_profiles,
  public.visits,
  public.payments,
  public.packages,
  public.home_visits,
  public.appointments,
  public.exercise_library,
  public.clinic_settings,
  public.patient_portal_access,
  public.patient_portal_access_logs,
  public.audit_logs
from anon;
