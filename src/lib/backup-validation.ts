const REQUIRED_BACKUP_TABLES = ["patients","visits","payments","packages","home_visits","appointments","exercise_library","clinic_settings"] as const;
const OPTIONAL_BACKUP_TABLES = ["payment_allocations","patient_exercise_assignments"] as const;

export function validateBackupSections(data: Record<string, unknown>): string | null {
  const missing = REQUIRED_BACKUP_TABLES.filter((table) => !Array.isArray(data[table]));
  if (missing.length) return "Backup is incomplete. Missing or invalid sections: " + missing.join(", ");
  const invalidOptional = OPTIONAL_BACKUP_TABLES.filter((table) => data[table] !== undefined && !Array.isArray(data[table]));
  if (invalidOptional.length) return "Backup contains invalid optional sections: " + invalidOptional.join(", ");
  if ((data.patients as unknown[]).length === 0) return "Backup contains no patient records.";
  return null;
}
