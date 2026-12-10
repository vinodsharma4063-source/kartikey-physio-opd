import ExcelJS from "exceljs";
import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { clinic } from "@/lib/clinic";

export async function GET(request: NextRequest) {
  const { supabase } = await requireUser();
  const month = request.nextUrl.searchParams.get("month") ?? new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata"}).format(new Date()).slice(0,7);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return NextResponse.json({ error: "Month must be YYYY-MM" }, { status: 400 });
  const start = month + "-01";
  const end = new Date(Date.UTC(Number(month.slice(0,4)), Number(month.slice(5,7)), 1)).toISOString().slice(0,10);
  const { data, error } = await supabase.from("payments").select("payment_date,amount,payment_method,payment_category,patients(full_name,patient_code)").gte("payment_date", start + "T00:00:00+05:30").lt("payment_date", end + "T00:00:00+05:30").order("payment_date");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const workbook = new ExcelJS.Workbook();
  workbook.creator = clinic.name;
  const sheet = workbook.addWorksheet("Monthly Collection");
  sheet.columns = [
    { header: "Payment Date", key: "date", width: 18 },
    { header: "Patient Code", key: "code", width: 16 },
    { header: "Patient Name", key: "patient", width: 28 },
    { header: "Category", key: "category", width: 18 },
    { header: "Method", key: "method", width: 18 },
    { header: "Amount (INR)", key: "amount", width: 18 }
  ];
  sheet.addRow([clinic.name]); sheet.addRow([clinic.address]); sheet.addRow([]); sheet.addRow(["Monthly collection", month]);
  for (const p of data ?? []) {
    const patient = p.patients as { full_name?: string; patient_code?: string } | null;
    sheet.addRow({
      date: p.payment_date ? new Date(p.payment_date).toLocaleDateString("en-IN",{timeZone:"Asia/Kolkata"}) : "",
      code: patient?.patient_code ?? "", patient: patient?.full_name ?? "",
      category: p.payment_category === "home_visit" ? "Home Visit" : "Clinic",
      method: p.payment_method ?? "", amount: Number(p.amount)
    });
  }
  const clinicTotal = (data ?? []).filter(p => p.payment_category !== "home_visit").reduce((s,p)=>s+Number(p.amount),0);
  const homeTotal = (data ?? []).filter(p => p.payment_category === "home_visit").reduce((s,p)=>s+Number(p.amount),0);
  sheet.addRow([]); sheet.addRow(["Clinic Collection", clinicTotal]); sheet.addRow(["Home Visit Collection", homeTotal]); sheet.addRow(["Total Collection", clinicTotal + homeTotal]);
  sheet.getRow(5).font = { bold: true }; sheet.getRow(sheet.rowCount - 3).font = { bold: true }; sheet.getRow(sheet.rowCount - 2).font = { bold: true }; sheet.getRow(sheet.rowCount - 1).font = { bold: true };
  const buffer = await workbook.xlsx.writeBuffer();
  return new Response(Buffer.from(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="kartikey-collection-${month}.xlsx"`,
      "Cache-Control": "private, no-store"
    }
  });
}
