import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { addPayment } from "@/app/actions";
export default async function PaymentsPage() {
  const { supabase } = await requireUser();
  const [{ data: patients }, { data: payments, error }, { data: homeVisits }] = await Promise.all([
    supabase.from("patients").select("id,patient_code,full_name").order("full_name").limit(500),
    supabase.from("payments").select("id,patient_id,amount,payment_method,payment_date,payment_category,notes,patients(full_name,patient_code)").order("payment_date",{ascending:false}).limit(100),
    supabase.from("home_visits").select("id,patient_id,visit_date,status,patients(full_name,patient_code)").order("visit_date",{ascending:false}).limit(300)
  ]);
  return <main className="min-h-screen p-5 sm:p-8"><div className="mx-auto max-w-6xl"><Link href="/dashboard" className="text-sm font-semibold text-blue-700">← डैशबोर्ड</Link><h1 className="mt-4 text-2xl font-bold">भुगतान प्रबंधन</h1>
    <div className="mt-6 grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
      <section className="h-fit rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">नया भुगतान</h2><form action={addPayment} className="mt-4 space-y-3">
        <label className="block text-sm">मरीज *<select name="patient_id" required className="mt-1 w-full rounded-lg border p-2"><option value="">मरीज चुनें</option>{(patients??[]).map(p=><option key={p.id} value={p.id}>{p.patient_code} — {p.full_name}</option>)}</select></label>
        <label className="block text-sm">राशि (₹) *<input name="amount" type="number" min="0.01" step="0.01" required className="mt-1 w-full rounded-lg border p-2"/></label>
        <label className="block text-sm">भुगतान तारीख *<input name="payment_date" type="date" required defaultValue={new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata"}).format(new Date())} className="mt-1 w-full rounded-lg border p-2"/></label>
        <label className="block text-sm">माध्यम<select name="payment_method" className="mt-1 w-full rounded-lg border p-2"><option>Cash</option><option>UPI</option><option>Card</option><option>Bank Transfer</option></select></label>
        <label className="block text-sm">प्रकार<select name="payment_category" className="mt-1 w-full rounded-lg border p-2"><option value="clinic">क्लिनिक</option><option value="home_visit">होम विजिट</option></select></label>
        <label className="block text-sm">होम विजिट (केवल होम विजिट भुगतान के लिए)<select name="home_visit_id" className="mt-1 w-full rounded-lg border p-2"><option value="">होम विजिट चुनें</option>{(homeVisits??[]).map(v=><option key={v.id} value={v.id}>{v.visit_date} — {(v.patients as {patient_code?:string,full_name?:string}|null)?.patient_code??""} {(v.patients as {full_name?:string}|null)?.full_name??""} · {v.status}</option>)}</select></label>
        <label className="block text-sm">नोट्स<textarea name="notes" rows={2} className="mt-1 w-full rounded-lg border p-2"/></label>
        <button className="w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white">भुगतान सेव करें</button>
      </form></section>
      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">भुगतान इतिहास</h2>{error?<p className="mt-4 text-rose-700">{error.message}</p>:<div className="mt-4 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left text-slate-500"><th className="p-2">तारीख</th><th className="p-2">मरीज</th><th className="p-2">प्रकार</th><th className="p-2">माध्यम</th><th className="p-2">राशि</th></tr></thead><tbody>{(payments??[]).map(p=><tr key={p.id} className="border-b"><td className="p-2">{new Date(p.payment_date??"").toLocaleDateString("en-IN",{timeZone:"Asia/Kolkata"})}</td><td className="p-2">{(p.patients as {full_name?:string,patient_code?:string}|null)?.full_name??"—"}</td><td className="p-2">{p.payment_category==="home_visit"?"होम विजिट":"क्लिनिक"}</td><td className="p-2">{p.payment_method}</td><td className="p-2 font-semibold">₹{Number(p.amount).toFixed(2)}</td></tr>)}</tbody></table>{!payments?.length&&<p className="py-8 text-center text-slate-500">अभी भुगतान रिकॉर्ड नहीं है।</p>}</div>}</section>
    </div>
  </div></main>;
}
