import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { validateBackupSections } from "@/lib/backup-validation";

const TABLES = ["patients","visits","payments","packages","home_visits","appointments","exercise_library","clinic_settings","payment_allocations","patient_exercise_assignments"] as const;
const PRIMARY_KEYS: Record<(typeof TABLES)[number], string> = { patients:"id", visits:"id", payments:"id", packages:"id", home_visits:"id", appointments:"id", exercise_library:"id", clinic_settings:"setting_key", payment_allocations:"id", patient_exercise_assignments:"id" };
const MAX_BYTES = 20 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    const { supabase, user } = await requireUser();
    const { data: profile, error: profileError } = await supabase.from("user_profiles").select("role").eq("user_id", user.id).maybeSingle();
    if (profileError || profile?.role !== "owner") return NextResponse.json({ error: "Only the Owner account can validate backups." }, { status: 403, headers: { "Cache-Control": "no-store" } });
    const declaredLength = Number(request.headers.get("content-length") ?? 0);
    if (declaredLength > MAX_BYTES) return NextResponse.json({ error: "Backup file exceeds 20 MB." }, { status: 413 });
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > MAX_BYTES) return NextResponse.json({ error: "Backup file exceeds 20 MB." }, { status: 413 });
    let backup: unknown;
    try { backup = JSON.parse(raw); } catch { return NextResponse.json({ error: "This is not a valid JSON file." }, { status: 400 }); }
    if (!backup || typeof backup !== "object" || Array.isArray(backup)) return NextResponse.json({ error: "Invalid backup format." }, { status: 400 });
    const payload = backup as Record<string, unknown>;
    if (payload.format !== "kartikey-clinic-backup" || payload.version !== 1 || !payload.data || typeof payload.data !== "object" || Array.isArray(payload.data)) {
      return NextResponse.json({ error: "This is not a supported Kartikey Clinic backup (version 1)." }, { status: 400 });
    }
    const data = payload.data as Record<string, unknown>;
    const sectionError = validateBackupSections(data);
    if (sectionError) return NextResponse.json({ error: sectionError }, { status: 400 });
    const counts = Object.fromEntries(TABLES.map((table) => [table, Array.isArray(data[table]) ? (data[table] as unknown[]).length : 0]));
    const patients = (Array.isArray(data.patients) ? data.patients : []) as Record<string, unknown>[];
    if (patients.some((p) => !p || typeof p !== "object" || typeof p.full_name !== "string" || !p.full_name.trim())) {
      return NextResponse.json({ error: "A patient record is missing a valid name." }, { status: 400 });
    }
    const codes = patients.map((p) => typeof p.patient_code === "string" ? p.patient_code.trim() : "").filter(Boolean);
    const duplicateInFile = [...new Set(codes.filter((code, i) => codes.indexOf(code) !== i))];
    const { data: existing, error } = await supabase.from("patients").select("patient_code").in("patient_code", [...new Set(codes)]);
    if (error) return NextResponse.json({ error: "Could not check duplicates against existing patients." }, { status: 500 });
    const existingCodes = (existing ?? []).map((p) => p.patient_code).filter((v): v is string => Boolean(v));
    const existingCountsEntries = await Promise.all(TABLES.map(async (table) => {
      const { count, error: countError } = await supabase.from(table).select(PRIMARY_KEYS[table], { count: "exact", head: true });
      if (countError) throw new Error("Could not verify whether the clinic database is empty.");
      return [table, count ?? 0] as const;
    }));
    const existingRecordCounts = Object.fromEntries(existingCountsEntries);
    const targetIsEmpty = Object.values(existingRecordCounts).every((count) => count === 0);
    return NextResponse.json({
      valid: true, version: payload.version, exportedAt: payload.exportedAt ?? null,
      clinic: typeof payload.clinic === "string" ? payload.clinic : "Unknown clinic",
      counts, duplicatePatientCodesInFile: duplicateInFile, patientCodesAlreadyInClinic: existingCodes,
      existingRecordCounts, targetIsEmpty,
      importEnabled: targetIsEmpty && duplicateInFile.length === 0 && existingCodes.length === 0,
      message: targetIsEmpty ? "Backup validated. The clinic data tables are empty and ready for a protected import." : "Import is blocked because this clinic already contains records. Nothing will be overwritten."
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Backup preview failed" }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
