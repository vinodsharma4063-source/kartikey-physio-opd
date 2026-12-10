import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";

const TABLES = ["patients","visits","payments","packages","home_visits","appointments","exercise_library","clinic_settings"] as const;
const MAX_BYTES = 20 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    const { supabase, user } = await requireUser();
    const { data: profile, error: profileError } = await supabase.from("user_profiles").select("role").eq("user_id", user.id).maybeSingle();
    if (profileError || profile?.role !== "owner") return NextResponse.json({ error: "बैकअप जाँच केवल Owner अकाउंट कर सकता है।" }, { status: 403, headers: { "Cache-Control": "no-store" } });
    const declaredLength = Number(request.headers.get("content-length") ?? 0);
    if (declaredLength > MAX_BYTES) return NextResponse.json({ error: "बैकअप फ़ाइल 20 MB से बड़ी है।" }, { status: 413 });
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > MAX_BYTES) return NextResponse.json({ error: "बैकअप फ़ाइल 20 MB से बड़ी है।" }, { status: 413 });
    let backup: unknown;
    try { backup = JSON.parse(raw); } catch { return NextResponse.json({ error: "यह वैध JSON फ़ाइल नहीं है।" }, { status: 400 }); }
    if (!backup || typeof backup !== "object" || Array.isArray(backup)) return NextResponse.json({ error: "बैकअप का प्रारूप सही नहीं है।" }, { status: 400 });
    const payload = backup as Record<string, unknown>;
    if (payload.format !== "kartikey-clinic-backup" || payload.version !== 1 || !payload.data || typeof payload.data !== "object" || Array.isArray(payload.data)) {
      return NextResponse.json({ error: "यह Kartikey Clinic का समर्थित backup (version 1) नहीं है।" }, { status: 400 });
    }
    const data = payload.data as Record<string, unknown>;
    const invalid = TABLES.filter((table) => data[table] !== undefined && !Array.isArray(data[table]));
    if (invalid.length) return NextResponse.json({ error: "इन टेबलों का डेटा सूची (array) के रूप में नहीं है: " + invalid.join(", ") }, { status: 400 });
    const counts = Object.fromEntries(TABLES.map((table) => [table, Array.isArray(data[table]) ? (data[table] as unknown[]).length : 0]));
    const patients = (Array.isArray(data.patients) ? data.patients : []) as Record<string, unknown>[];
    if (patients.some((p) => !p || typeof p !== "object" || typeof p.full_name !== "string" || !p.full_name.trim())) {
      return NextResponse.json({ error: "मरीज सूची में नाम गायब या गलत है।" }, { status: 400 });
    }
    const codes = patients.map((p) => typeof p.patient_code === "string" ? p.patient_code.trim() : "").filter(Boolean);
    const duplicateInFile = [...new Set(codes.filter((code, i) => codes.indexOf(code) !== i))];
    const { data: existing, error } = await supabase.from("patients").select("patient_code").in("patient_code", [...new Set(codes)]);
    if (error) return NextResponse.json({ error: "मौजूदा मरीजों से duplicate जाँच नहीं हो सकी।" }, { status: 500 });
    const existingCodes = (existing ?? []).map((p) => p.patient_code).filter((v): v is string => Boolean(v));
    return NextResponse.json({
      valid: true, version: payload.version, exportedAt: payload.exportedAt ?? null,
      clinic: typeof payload.clinic === "string" ? payload.clinic : "Unknown clinic",
      counts, duplicatePatientCodesInFile: duplicateInFile,
      patientCodesAlreadyInClinic: existingCodes,
      importEnabled: false,
      message: "यह केवल preview है। अभी कोई रिकॉर्ड database में import या overwrite नहीं किया गया।"
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Backup preview failed" }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
