import React from "react";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import { NextResponse, type NextRequest } from "next/server";
import { requireUser } from "@/lib/auth";
import { PatientBill } from "@/lib/patient-bill";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireUser();
  const { id } = await params;
  if (!/^\d+$/.test(id)) return NextResponse.json({ error: "Invalid patient id" }, { status: 400 });
  const patientId = Number(id);
  const [{ data: patient, error }, { data: visits }, { data: payments }] = await Promise.all([
    supabase.from("patients").select("patient_code,full_name,phone,address,diagnosis").eq("id", patientId).maybeSingle(),
    supabase.from("visits").select("visit_date,session_number,attendance_status,treatment,fee").eq("patient_id", patientId).order("visit_date").order("id"),
    supabase.from("payments").select("payment_date,amount,payment_method,payment_category").eq("patient_id", patientId).order("payment_date")
  ]);
  if (error || !patient) return NextResponse.json({ error: "Patient not found" }, { status: 404 });
  const document = React.createElement(PatientBill, { patient, visits: visits ?? [], payments: payments ?? [] }) as unknown as React.ReactElement<DocumentProps>;
  const pdf = await renderToBuffer(document);
  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="patient-${patientId}-bill.pdf"`,
      "Cache-Control": "private, no-store"
    }
  });
}
