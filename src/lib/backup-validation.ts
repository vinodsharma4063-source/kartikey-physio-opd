const BACKUP_TABLES = ["patients","visits","payments","packages","home_visits","appointments","exercise_library","clinic_settings"] as const;

export function validateBackupSections(data: Record<string, unknown>): string | null {
  const missing = BACKUP_TABLES.filter((table) => !Array.isArray(data[table]));
  if (missing.length) return "Backup is incomplete. Missing or invalid sections: " + missing.join(", ");
  if ((data.patients as unknown[]).length === 0) return "Backup contains no patient records.";
  return null;
}
