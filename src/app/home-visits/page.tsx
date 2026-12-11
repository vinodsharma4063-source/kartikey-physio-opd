import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { addHomeVisit, updateHomeVisitStatus } from "@/app/actions";
import { treatmentSuggestions } from "@/lib/treatments";
export default async function HomeVisitsPage(){
 const {supabase}=await requireUser();
 const [{data:patients},{data:visits,error}]=await Promise.all([
  supabase.from("patients").select("id,patient_code,full_name").order("full_name").limit(500),
  supabase.from("home_visits").select("id,visit_date,status,treatment,fee,patients(full_name,patient_code)").order("visit_date",{ascending:false}).limit(100)
 ]);
 return <main className="min-h-screen p-5 sm:p-8"><div className="mx-auto max-w-6xl"><Link href="/dashboard" className="text-sm font-semibold text-blue-700">← Dashboard</Link><h1 className="mt-4 text-2xl font-bold">Home Visits</h1>
 <div className="mt-6 grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]"><section className="h-fit rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">New Home Visit</h2><form action={addHomeVisit} className="mt-4 space-y-3">
 <label className="block text-sm">Patient<select name="patient_id" required className="mt-1 w-full rounded-lg border p-2"><option value="">Select</option>{(patients??[]).map(p=><option key={p.id} value={p.id}>{p.patient_code} — {p.full_name}</option>)}</select></label>
 <label className="block text-sm">Date<input name="visit_date" type="date" required defaultValue={new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata"}).format(new Date())} className="mt-1 w-full rounded-lg border p-2"/></label>
 <label className="block text-sm">Status<select name="status" className="mt-1 w-full rounded-lg border p-2"><option>Scheduled</option><option>Completed</option><option>Cancelled</option></select></label>
 <label className="block text-sm">Treatment<input name="treatment" list="treatment-options" placeholder="Type or select a treatment" className="mt-1 w-full rounded-lg border p-2"/><datalist id="treatment-options">{treatmentSuggestions.map((treatment)=><option key={treatment} value={treatment}/>)}</datalist></label><label className="block text-sm">Fee ₹<input name="fee" type="number" min="0" step="0.01" defaultValue="0" className="mt-1 w-full rounded-lg border p-2"/></label><label className="block text-sm">Notes<textarea name="notes" className="mt-1 w-full rounded-lg border p-2"/></label><button className="w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white">Save Home Visit</button>
 </form></section><section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">Home Visit Records</h2>{error?<p className="mt-4 text-rose-700">{error.message}</p>:<div className="mt-4 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left"><th className="p-2">Date</th><th className="p-2">Patient</th><th className="p-2">Treatment</th><th className="p-2">Status</th><th className="p-2">Fee</th></tr></thead><tbody>{(visits??[]).map(v=><tr key={v.id} className="border-b"><td className="p-2">{v.visit_date}</td><td className="p-2">{(v.patients as {full_name?:string}|null)?.full_name??"—"}</td><td className="p-2">{v.treatment??"—"}</td><td className="p-2"><form action={updateHomeVisitStatus} className="flex items-center gap-1"><input type="hidden" name="id" value={v.id}/><select name="status" defaultValue={v.status} className="max-w-32 rounded border p-1 text-xs"><option>Scheduled</option><option>Completed</option><option>Cancelled</option></select><button className="rounded bg-slate-100 px-2 py-1 text-xs">Save</button></form></td><td className="p-2">₹{Number(v.fee).toFixed(2)}</td></tr>)}</tbody></table></div>}</section></div>
 </div></main>;
}
