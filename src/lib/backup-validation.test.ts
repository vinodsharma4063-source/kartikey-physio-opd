import { describe, expect, it } from "vitest";
import { validateBackupSections } from "./backup-validation";

const validBackup = {
  patients: [{ full_name: "Test Patient" }],
  visits: [], payments: [], packages: [], home_visits: [],
  appointments: [], exercise_library: [], clinic_settings: []
};

describe("backup section validation", () => {
  it("accepts a complete backup with at least one patient", () => {
    expect(validateBackupSections(validBackup)).toBeNull();
  });

  it("rejects missing sections", () => {
    const { payments: _payments, ...incomplete } = validBackup;
    expect(validateBackupSections(incomplete)).toContain("payments");
  });

  it("rejects a section with the wrong type", () => {
    expect(validateBackupSections({ ...validBackup, visits: {} })).toContain("visits");
  });

  it("accepts older version-1 backups without the newer optional sections", () => {\n    expect(validateBackupSections(validBackup)).toBeNull();\n  });\n\n  it("rejects an optional section with the wrong type", () => {\n    expect(validateBackupSections({ ...validBackup, payment_allocations: {} })).toContain("payment_allocations");\n  });\n\n  it("rejects an empty patient list", () => {
    expect(validateBackupSections({ ...validBackup, patients: [] })).toContain("no patient");
  });
});
