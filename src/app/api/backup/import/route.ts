import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import type { Json } from "@/types/database";

const MAX_BYTES = 20 * 1024 * 1024;
const TABLES = ["patients","visits","payments","packages","home_visits","appointments","exercise_library","clinic_settings"] as const;

export async function POST(request: NextRequest) {
  try {
    const { supabase, user } = await requireUser();
    const { data: profile, error: profileError } = await supabase.from("user_profiles").select("role").eq("user_id", user.id).maybeSingle();
    if (profileError || profile?.role !== "owner") {
      return NextResponse.json({ error: "Only the clinic Owner can import a backup." }, { status: 403, headers: { "Cache-Control": "no-store" } });
    }

    const declaredLength = Number(request.headers.get("content-length") ?? 0);
    if (declaredLength > MAX_BYTES) return NextResponse.json({ error: "Backup file exceeds 20 MB." }, { status: 413 });
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > MAX_BYTES) return NextResponse.json({ error: "Backup file exceeds 20 MB." }, { status: 413 });

    let backup: unknown;
    try { backup = JSON.parse(raw); } catch {
      return NextResponse.json({ error: "This is not a valid JSON file." }, { status: 400 });
    }
    if (!backup || typeof backup !== "object" || Array.isArray(backup)) {
      return NextResponse.json({ error: "Invalid backup format." }, { status: 400 });
    }
    const payload = backup as Record<string, unknown>;
    if (payload.format !== "kartikey-clinic-backup" || payload.version !== 1 || !payload.data || typeof payload.data !== "object" || Array.isArray(payload.data)) {
      return NextResponse.json({ error: "Unsupported Kartikey Clinic backup. Version 1 is required." }, { status: 400 });
    }
    const data = payload.data as Record<string, unknown>;
    const invalid = TABLES.filter((table) => data[table] !== undefined && !Array.isArray(data[table]));
    if (invalid.length) return NextResponse.json({ error: "Invalid backup sections: " + invalid.join(", ") }, { status: 400 });

    const patients = (Array.isArray(data.patients) ? data.patients : []) as Record<string, unknown>[];
    if (patients.some((p) => !p || typeof p !== "object" || typeof p.full_name !== "string" || !p.full_name.trim())) {
      return NextResponse.json({ error: "A patient record is missing a valid name." }, { status: 400 });
    }
    const codes = patients.map((p) => typeof p.patient_code === "string" ? p.patient_code.trim() : "").filter(Boolean);
    if (new Set(codes).size !== codes.length) {
      return NextResponse.json({ error: "The backup contains duplicate patient codes. Correct the file before importing." }, { status: 409 });
    }

    const { data: result, error } = await supabase.rpc("import_clinic_backup", { p_data: data as Json });
    if (error) {
      const status = /only when all clinic data tables are empty/i.test(error.message) ? 409 : 400;
      return NextResponse.json({ error: error.message }, { status, headers: { "Cache-Control": "no-store" } });
    }
    return NextResponse.json({ success: true, result, message: "Backup imported successfully. Verify patient, session and payment totals before using the clinic app." }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Backup import failed." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
