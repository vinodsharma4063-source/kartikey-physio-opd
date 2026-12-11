import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { addVisit } from "@/app/actions";
import { treatmentSuggestions } from "@/lib/treatments";
async function allRows<T>(query:{range:(from:number,to:number)=>PromiseLike<{data:T[]|null;error:{message:string}|null}>}){const rows:T[]=[];for(let from=0;;from+=1000){const {data,error}=await query.range(from,from+999);if(error)throw new Error(error.message);rows.push(...(data??[]));if(!data||data.length<1000)return rows;}}
export default async function OpdPage() {
  const { supabase } = await requireUser();
  const [patients, packages, visits] = await Promise.all([
    allRows(supabase.from("patients").select("id,patient_code,full_name").order("full_name")),
    allRows(supabase.from("packages").select("id,patient_id,package_name,total_sessions,completed_sessions,patients(full_name,patient_code)").order("created_at",{ascending:false})),
    allRows(supabase.from("visits").select("id,patient_id,package_id,visit_date,session_number,attendance_status,treatment,fee,notes,patients(full_name,patient_code)").order("visit_date",{ascending:false}).order("id",{ascending:false}))
  ]);
  return <main className="min-h-screen p-5 sm:p-8"><div className="mx-auto max-w-6xl"><Link href="/dashboard" className="text-sm font-semibold text-blue-700">← Dashboard</Link><h1 className="mt-4 text-2xl font-bold">Daily Attendance / OPD Sessions</h1>
    <div className="mt-6 grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
      <section className="h-fit rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">Record Session</h2>
        <form action={addVisit} className="mt-4 space-y-3">
          <label className="block text-sm">Patient *<select name="patient_id" required className="mt-1 w-full rounded-lg border p-2"><option value="">Patient Select</option>{(patients??[]).map(p=><option key={p.id} value={p.id}>{p.patient_code} — {p.full_name}</option>)}</select></label>
          <label className="block text-sm">Date *<input name="visit_date" type="date" required defaultValue={new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata"}).format(new Date())} className="mt-1 w-full rounded-lg border p-2"/></label>
          <label className="block text-sm">Package (Optional)<select name="package_id" className="mt-1 w-full rounded-lg border p-2"><option value="">Regular Session</option>{(packages??[]).map(p=><option key={p.id} value={p.id}>{p.package_name} — {(p.patients as {full_name?:string}|null)?.full_name??"Patient"} ({p.completed_sessions??0}/{p.total_sessions})</option>)}</select></label>
          <label className="block text-sm">Attendance<select name="attendance_status" className="mt-1 w-full rounded-lg border p-2"><option>Present</option><option>Absent</option><option>Holiday</option></select></label>
          <label className="block text-sm">Treatment<input name="treatment" list="treatment-options" placeholder="Type or select: IFT, TENS..." className="mt-1 w-full rounded-lg border p-2"/><datalist id="treatment-options">{treatmentSuggestions.map((treatment)=><option key={treatment} value={treatment}/>)}</datalist><span className="mt-1 block text-xs text-slate-500">Select a common treatment or enter multiple treatments separated by commas.</span></label>
          <label className="block text-sm">Session Fee (₹)<input name="fee" type="number" min="0" step="0.01" defaultValue="500" className="mt-1 w-full rounded-lg border p-2"/></label>
          <label className="block text-sm">Notes<textarea name="notes" rows={2} className="mt-1 w-full rounded-lg border p-2"/></label>
          <button className="w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white">Save Session</button>
        </form>
        <p className="mt-3 text-xs leading-5 text-slate-500">Absent and Holiday sessions are automatically saved with ₹0 fee. Session numbers are ordered by date.</p>
      </section>
      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">Previous Sessions</h2>{<div className="mt-4 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left text-slate-500"><th className="p-2">Date</th><th className="p-2">Patient</th><th className="p-2">Session</th><th className="p-2">Status</th><th className="p-2">Fee</th></tr></thead><tbody>{(visits??[]).map(v=><tr key={v.id} className="border-b"><td className="p-2">{v.visit_date}</td><td className="p-2">{(v.patients as {full_name?:string,patient_code?:string}|null)?.full_name ?? "—"}<span className="block text-xs text-slate-500">{(v.patients as {patient_code?:string}|null)?.patient_code}</span></td><td className="p-2">{v.session_number??"—"}</td><td className="p-2">{v.attendance_status}</td><td className="p-2">₹{Number(v.fee??0).toFixed(2)}</td></tr>)}</tbody></table>{!visits?.length && <p className="py-8 text-center text-slate-500">No sessions recorded yet.</p>}</div>}</section>
    </div>
  </div></main>;
}
