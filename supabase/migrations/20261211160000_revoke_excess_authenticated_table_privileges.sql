-- RLS does not protect TRUNCATE. Remove schema-level privileges that clinic users
-- do not need at runtime, while preserving DML grants governed by existing RLS.
revoke truncate, references, trigger on table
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
from authenticated, anon;
