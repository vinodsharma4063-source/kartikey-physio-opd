import React from "react";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import { NextResponse, type NextRequest } from "next/server";
import { requireUser } from "@/lib/auth";
import { PatientBill } from "@/lib/patient-bill";

const validDate = (value: string | null) => {
  if (!value || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00.000Z");
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireUser();
  const { id } = await params;
  if (!/^\\d+$/.test(id)) return NextResponse.json({ error: "Invalid patient id" }, { status: 400 });
  const patientId = Number(id);
  const from = request.nextUrl.searchParams.get("from");
  const to = request.nextUrl.searchParams.get("to");
  if ((from || to) && (!validDate(from) || !validDate(to) || from! > to!)) {
    return NextResponse.json({ error: "Provide a valid From and To date (YYYY-MM-DD)." }, { status: 400 });
  }

  let visitsQuery = supabase.from("visits").select("visit_date,session_number,attendance_status,treatment,fee").eq("patient_id", patientId).order("visit_date").order("id");
  let paymentsQuery = supabase.from("payments").select("payment_date,amount,payment_method,payment_category").eq("patient_id", patientId).order("payment_date");
  if (from && to) {
    visitsQuery = visitsQuery.gte("visit_date", from).lte("visit_date", to);
    paymentsQuery = paymentsQuery.gte("payment_date", from + "T00:00:00+05:30").lt("payment_date", new Date(new Date(to + "T00:00:00+05:30").getTime() + 86400000).toISOString());
  }
  const [{ data: patient, error: patientError }, { data: visits, error: visitsError }, { data: payments, error: paymentsError }] = await Promise.all([
    supabase.from("patients").select("patient_code,full_name,phone,address,diagnosis").eq("id", patientId).maybeSingle(),
    visitsQuery,
    paymentsQuery
  ]);
  if (patientError || !patient) return NextResponse.json({ error: "Patient not found" }, { status: 404 });
  if (visitsError || paymentsError) return NextResponse.json({ error: "Could not load the complete billing history. Please try again." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  const period = from && to ? `${from} to ${to}` : undefined;
  const document = React.createElement(PatientBill, { patient, visits: (visits ?? []).map((visit) => ({ ...visit, visit_date: visit.visit_date ?? "" })), payments: payments ?? [], period }) as unknown as React.ReactElement<DocumentProps>;
  const pdf = await renderToBuffer(document);
  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="patient-${patientId}-bill${period ? "-range" : ""}.pdf"`,
      "Cache-Control": "private, no-store"
    }
  });
}
