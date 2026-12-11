import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { updatePatient, assignExerciseToPatient, deactivatePatientExercise, revokePatientPortalAccess } from "@/app/actions";
import { calculateAccountLedger } from "@/lib/billing";
import PatientPortalIssuer from "./portal-issuer";
type Props = { params: Promise<{ id: string }> };

async function allRows<T>(query: { range: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }> }) {
  const rows: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await query.range(from, from + 999);
    if (error) throw new Error(error.message);
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) return rows;
  }
}

export default async function PatientDetailPage({ params }: Props) {
  const { supabase } = await requireUser();
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const patientId = Number(id);
  const [{ data: patient, error }, visits, payments, packages, homeVisits, allocations, exercises, assignments, portalLinks] = await Promise.all([
    supabase.from("patients").select("*").eq("id", patientId).maybeSingle(),
    allRows(supabase.from("visits").select("*").eq("patient_id", patientId).order("visit_date").order("id")),
    allRows(supabase.from("payments").select("*").eq("patient_id", patientId).order("payment_date", { ascending: false })),
    allRows(supabase.from("packages").select("id,package_name,total_sessions,completed_sessions,package_amount,start_date").eq("patient_id", patientId).order("start_date")),
    allRows(supabase.from("home_visits").select("id,visit_date,status,fee,treatment").eq("patient_id", patientId).order("visit_date")),
    allRows(supabase.from("payment_allocations").select("amount").eq("patient_id", patientId)),
    allRows(supabase.from("exercise_library").select("id,diagnosis,title_hi,rehab_phase").eq("is_published", true).order("diagnosis").order("title_hi")),
    allRows(supabase.from("patient_exercise_assignments").select("id,exercise_id,is_active,patient_notes_hi").eq("patient_id", patientId).eq("is_active", true)),
    allRows(supabase.from("patient_portal_access").select("id,created_at,expires_at,view_count,max_views,device_hash").eq("patient_id", patientId).is("revoked_at", null).order("created_at", { ascending: false }))
  ]);
  if (error || !patient) notFound();

  const opdFees = visits.filter(v => !v.package_id).reduce((sum, v) => sum + Number(v.fee ?? 0), 0);
  const packageFees = packages.reduce((sum, p) => sum + Number(p.package_amount ?? 0), 0);
  const homeVisitFees = homeVisits.filter(v => v.status === "Completed").reduce((sum, v) => sum + Number(v.fee ?? 0), 0);
  const allocatedPayments = allocations.reduce((sum, a) => sum + Number(a.amount ?? 0), 0);
  const totalPayments = payments.reduce((sum, p) => sum + Number(p.amount ?? 0), 0);
  const unallocatedPayments = Math.max(totalPayments - allocatedPayments, 0);
  const ledger = calculateAccountLedger({ opdFees, packageFees, homeVisitFees, allocatedPayments, unallocatedPayments });

  return <main className="min-h-screen p-5 sm:p-8"><div className="mx-auto max-w-5xl">
    <Link href="/patients" className="text-sm font-semibold text-blue-700">← Patient List</Link>
    <section className="mt-5 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <p className="text-sm font-semibold text-teal-700">{patient.patient_code ?? "Patient"}</p><h1 className="mt-1 text-2xl font-bold">{patient.full_name}</h1>
      <p className="mt-2 text-sm text-slate-600">{patient.phone ?? "No phone number"} · {patient.age ?? "—"} · {patient.gender ?? "—"}</p>
      <p className="mt-2 text-sm">Diagnosis: {patient.diagnosis ?? "—"}</p><p className="mt-1 text-sm">Address: {patient.address ?? "—"}</p><p className="mt-1 text-sm">Medical History: {patient.medical_history ?? "—"}</p>
      <h2 className="mt-6 font-bold">Patient Account Ledger</h2>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {[[ "OPD Fees", ledger.opdFees ],[ "Package Charges", ledger.packageFees ],[ "Home Visit Charges", ledger.homeVisitFees ],[ "Total Charges", ledger.totalCharges ],[ "Allocated Payments", ledger.allocatedPayments ],[ "Unallocated / Advance", ledger.unallocatedPayments ],[ "Total Received", ledger.totalPaid ],[ "Balance Due", ledger.balanceDue ]].map(([label,value])=><div key={String(label)} className="rounded-xl bg-slate-50 p-3"><span className="text-xs text-slate-500">{label}</span><b className="block">₹{Number(value).toFixed(2)}</b></div>)}
      </div>
      {ledger.advanceCredit > 0 && <p className="mt-3 text-sm font-medium text-emerald-700">Advance Credit: ₹{ledger.advanceCredit.toFixed(2)}</p>}
      <details className="mt-5 rounded-xl border border-slate-200 p-4">
        <summary className="cursor-pointer font-semibold text-blue-700">Edit Patient Details</summary>
        <form action={updatePatient} className="mt-4 grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="patient_id" value={patientId}/>
          <label className="text-sm">Full Name *<input name="full_name" required minLength={2} defaultValue={patient.full_name} className="mt-1 w-full rounded-lg border p-2"/></label>
          <label className="text-sm">Mobile<input name="phone" defaultValue={patient.phone??""} className="mt-1 w-full rounded-lg border p-2"/></label>
          <label className="text-sm">Age<input name="age" type="number" min="0" max="120" defaultValue={patient.age??""} className="mt-1 w-full rounded-lg border p-2"/></label>
          <label className="text-sm">Gender<select name="gender" defaultValue={patient.gender??""} className="mt-1 w-full rounded-lg border p-2"><option value="">Select</option><option>Male</option><option>Female</option><option>Other</option></select></label>
          <label className="text-sm sm:col-span-2">Diagnosis<input name="diagnosis" defaultValue={patient.diagnosis??""} className="mt-1 w-full rounded-lg border p-2"/></label>
          <label className="text-sm sm:col-span-2">Address<textarea name="address" rows={2} defaultValue={patient.address??""} className="mt-1 w-full rounded-lg border p-2"/></label>
          <label className="text-sm sm:col-span-2">Medical History<textarea name="medical_history" rows={3} defaultValue={patient.medical_history??""} className="mt-1 w-full rounded-lg border p-2"/></label>
          <button className="rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white sm:col-span-2">Update Patient Details</button>
        </form>
      </details>
      <section className="mt-6 rounded-2xl border border-teal-100 bg-teal-50/40 p-5">
        <h2 className="font-bold">Patient Exercise Plan</h2>
        <p className="mt-1 text-sm text-slate-600">केवल Published व्यायाम इस मरीज को assign किए जा सकते हैं।</p>
        <form action={assignExerciseToPatient} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <input type="hidden" name="patient_id" value={patientId}/>
          <label className="text-sm">व्यायाम चुनें<select name="exercise_id" required className="mt-1 block w-full rounded-lg border p-2"><option value="">Select exercise</option>{exercises.map(e=><option key={e.id} value={e.id}>{e.title_hi} · {e.diagnosis} · {e.rehab_phase}</option>)}</select></label>
          <label className="text-sm">मरीज के लिए निर्देश<textarea name="patient_notes_hi" rows={1} maxLength={1000} placeholder="वैकल्पिक निर्देश" className="mt-1 block w-full rounded-lg border p-2"/></label>
          <button className="rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white">Assign Exercise</button>
        </form>
        <div className="mt-4 divide-y rounded-lg border bg-white">{assignments.map(a=>{const e=exercises.find(item=>item.id===a.exercise_id);return <div key={a.id} className="flex items-center justify-between gap-3 p-3"><div><b className="text-sm">{e?.title_hi??"Exercise"}</b><p className="text-xs text-slate-500">{e?.diagnosis} · {e?.rehab_phase}{a.patient_notes_hi? " · "+a.patient_notes_hi:""}</p></div><form action={deactivatePatientExercise}><input type="hidden" name="patient_id" value={patientId}/><input type="hidden" name="assignment_id" value={a.id}/><button className="rounded-lg border px-3 py-1.5 text-xs font-semibold">Remove</button></form></div>})}{!assignments.length&&<p className="p-4 text-sm text-slate-500">अभी कोई exercise assign नहीं है।</p>}</div>
      </section>
      <PatientPortalIssuer patientId={patientId}/>
      <section className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="font-semibold">Active Portal Links</h3>
        <div className="mt-2 divide-y">{portalLinks.map(link=><div key={link.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
          <div><p className="font-medium">Created: {new Date(link.created_at).toLocaleString("en-IN")}</p><p className="text-xs text-slate-500">Expires: {new Date(link.expires_at).toLocaleString("en-IN")} · Views: {link.view_count}/{link.max_views} · Device: {link.device_hash ? "Bound" : "Not yet bound"}</p></div>
          <form action={revokePatientPortalAccess}><input type="hidden" name="patient_id" value={patientId}/><input type="hidden" name="access_id" value={link.id}/><button className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-semibold text-rose-700">Revoke Link</button></form>
        </div>)}{!portalLinks.length&&<p className="py-3 text-sm text-slate-500">कोई active portal link नहीं है।</p>}</div>
      </section>
      <a href={`/api/billing/patient/${patientId}`} className="mt-5 inline-flex rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white">Download Complete Patient Bill PDF</a>
      <form action={`/api/billing/patient/${patientId}`} method="get" className="mt-5 grid gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="text-sm">From Date<input name="from" type="date" required className="mt-1 block w-full rounded-lg border p-2"/></label>
        <label className="text-sm">To Date<input name="to" type="date" required className="mt-1 block w-full rounded-lg border p-2"/></label>
        <button className="rounded-lg border border-blue-700 px-4 py-2 text-sm font-semibold text-blue-700">Date-to-Date Bill PDF</button>
      </form>
    </section>
    <section className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><div className="flex items-center justify-between"><h2 className="font-bold">Session History</h2><Link href="/opd" className="text-sm text-blue-700">Add Session</Link></div>
      <div className="mt-4 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left text-slate-500"><th className="p-2">Date</th><th className="p-2">Session</th><th className="p-2">Attendance</th><th className="p-2">Treatment</th><th className="p-2">Fee</th></tr></thead><tbody>{visits.map(v=><tr key={v.id} className="border-b"><td className="p-2">{v.visit_date}</td><td className="p-2">{v.session_number ?? "—"}</td><td className="p-2">{v.attendance_status}</td><td className="p-2">{v.treatment ?? "—"}</td><td className="p-2">₹{Number(v.fee ?? 0).toFixed(2)}</td></tr>)}</tbody></table>{!visits.length && <p className="py-5 text-center text-slate-500">No session records yet.</p>}</div>
    </section>
    <section className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">Package History</h2><div className="mt-3 divide-y">{packages.map(p=><div key={p.id} className="flex justify-between gap-3 py-2 text-sm"><span>{p.package_name} · {p.completed_sessions??0}/{p.total_sessions} sessions</span><b>₹{Number(p.package_amount).toFixed(2)}</b></div>)}</div></section>
    <section className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">Home Visit History</h2><div className="mt-3 divide-y">{homeVisits.map(v=><div key={v.id} className="flex justify-between gap-3 py-2 text-sm"><span>{v.visit_date} · {v.status} · {v.treatment??"—"}</span><b>₹{Number(v.fee).toFixed(2)}</b></div>)}</div></section>
    <section className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">Payment History</h2><div className="mt-3 divide-y">{payments.map(p=><div key={p.id} className="flex justify-between gap-3 py-2 text-sm"><span>{p.payment_date?new Date(p.payment_date).toLocaleDateString("en-IN",{timeZone:"Asia/Kolkata"}):"—"} · {p.payment_method} · {p.payment_category==="home_visit"?"Home Visit":"Clinic"}</span><b>₹{Number(p.amount).toFixed(2)}</b></div>)}</div></section>
  </div></main>;
}
