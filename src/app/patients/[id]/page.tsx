import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { updatePatient } from "@/app/actions";
import { calculateBalance } from "@/lib/billing";
type Props = { params: Promise<{ id: string }> };
export default async function PatientDetailPage({ params }: Props) {
  const { supabase } = await requireUser();
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const patientId = Number(id);
  const [{ data: patient, error }, { data: visits }, { data: payments }] = await Promise.all([
    supabase.from("patients").select("*").eq("id", patientId).maybeSingle(),
    supabase.from("visits").select("*").eq("patient_id", patientId).order("visit_date", { ascending: true }).order("id", { ascending: true }),
    supabase.from("payments").select("*").eq("patient_id", patientId).order("payment_date", { ascending: false })
  ]);
  if (error || !patient) notFound();
  const fees = (visits ?? []).reduce((sum, v) => sum + Number(v.fee ?? 0), 0);
  const paid = (payments ?? []).filter(p => p.payment_category !== "home_visit").reduce((sum, p) => sum + Number(p.amount ?? 0), 0);
  const balance = calculateBalance(fees, paid);
  return <main className="min-h-screen p-5 sm:p-8"><div className="mx-auto max-w-5xl">
    <Link href="/patients" className="text-sm font-semibold text-blue-700">← Patient List</Link>
    <section className="mt-5 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <p className="text-sm font-semibold text-teal-700">{patient.patient_code ?? "Patient"}</p><h1 className="mt-1 text-2xl font-bold">{patient.full_name}</h1>
      <p className="mt-2 text-sm text-slate-600">{patient.phone ?? "No phone number"} · {patient.age ?? "—"} · {patient.gender ?? "—"}</p>
      <p className="mt-2 text-sm">Diagnosis: {patient.diagnosis ?? "—"}</p><p className="mt-1 text-sm">Address: {patient.address ?? "—"}</p><p className="mt-1 text-sm">Medical History: {patient.medical_history ?? "—"}</p>
      <div className="mt-5 grid grid-cols-3 gap-2"><div className="rounded-xl bg-slate-50 p-3"><span className="text-xs text-slate-500">Session Fees</span><b className="block">₹{fees.toFixed(2)}</b></div><div className="rounded-xl bg-slate-50 p-3"><span className="text-xs text-slate-500">Paid (Clinic)</span><b className="block">₹{paid.toFixed(2)}</b></div><div className="rounded-xl bg-slate-50 p-3"><span className="text-xs text-slate-500">Balance Due</span><b className="block">₹{balance.balanceDue.toFixed(2)}</b>{balance.advanceCredit>0&&<span className="mt-1 block text-xs text-emerald-700">Advance ₹{balance.advanceCredit.toFixed(2)}</span>}</div></div>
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
      <a href={`/api/billing/patient/${patientId}`} className="mt-5 inline-flex rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white">Download Complete Patient Bill PDF</a>
      <form action={`/api/billing/patient/${patientId}`} method="get" className="mt-5 grid gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="text-sm">From Date<input name="from" type="date" required className="mt-1 block w-full rounded-lg border p-2"/></label>
        <label className="text-sm">To Date<input name="to" type="date" required className="mt-1 block w-full rounded-lg border p-2"/></label>
        <button className="rounded-lg border border-blue-700 px-4 py-2 text-sm font-semibold text-blue-700">Date-to-Date Bill PDF</button>
      </form>
    </section>
    <section className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><div className="flex items-center justify-between"><h2 className="font-bold">Session History</h2><Link href="/opd" className="text-sm text-blue-700">Add Session</Link></div>
      <div className="mt-4 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left text-slate-500"><th className="p-2">Date</th><th className="p-2">Session</th><th className="p-2">Attendance</th><th className="p-2">Treatment</th><th className="p-2">Fee</th></tr></thead><tbody>{(visits ?? []).map(v=><tr key={v.id} className="border-b"><td className="p-2">{v.visit_date}</td><td className="p-2">{v.session_number ?? "—"}</td><td className="p-2">{v.attendance_status}</td><td className="p-2">{v.treatment ?? "—"}</td><td className="p-2">₹{Number(v.fee ?? 0).toFixed(2)}</td></tr>)}</tbody></table>{!visits?.length && <p className="py-5 text-center text-slate-500">No session records yet.</p>}</div>
    </section>
    <section className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">Payment History</h2><div className="mt-3 divide-y">{(payments??[]).map(p=><div key={p.id} className="flex justify-between gap-3 py-2 text-sm"><span>{p.payment_date?new Date(p.payment_date).toLocaleDateString("en-IN",{timeZone:"Asia/Kolkata"}):"—"} · {p.payment_method}</span><b>₹{Number(p.amount).toFixed(2)}</b></div>)}</div></section>
  </div></main>;
}
