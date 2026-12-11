import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { clinic } from "@/lib/clinic";

async function allRows<T>(query: { range: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }> }) {
  const rows: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await query.range(from, from + 999);
    if (error) throw new Error(error.message);
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) return rows;
  }
}

export async function GET() {
  try {
    const { supabase, user } = await requireUser();
    const { data: profile, error: profileError } = await supabase.from("user_profiles").select("role").eq("user_id", user.id).maybeSingle();
    if (profileError) throw new Error("Backup permission could not be verified.");
    if (profile?.role !== "owner") return NextResponse.json({ error: "Only the clinic Owner can download backups." }, { status: 403, headers: { "Cache-Control": "no-store" } });
    const tables = ["patients","visits","payments","packages","home_visits","appointments","exercise_library","clinic_settings"] as const;
    const data = await Promise.all(tables.map(async (table) => {
      if (table === "clinic_settings") {
        return [table, await allRows(supabase.from("clinic_settings").select("*").order("setting_key"))] as const;
      }
      return [table, await allRows(supabase.from(table).select("*").order("id"))] as const;
    }));
    const payload = {
      format: "kartikey-clinic-backup",
      version: 1,
      exportedAt: new Date().toISOString(),
      clinic: clinic.name,
      data: Object.fromEntries(data)
    };
    return new Response(JSON.stringify(payload, null, 2), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="kartikey-clinic-backup-${new Date().toISOString().slice(0,10)}.json"`,
        "Cache-Control": "private, no-store"
      }
    });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Backup failed" }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
