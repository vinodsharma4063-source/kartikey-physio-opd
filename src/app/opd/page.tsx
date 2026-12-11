import Link from "next/link";
import { requireUser } from "@/lib/auth";
import OpdSessionForm from "./session-form";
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
        <OpdSessionForm patients={patients} packages={packages}/>
        <p className="mt-3 text-xs leading-5 text-slate-500">Absent and Holiday sessions are automatically saved with ₹0 fee. Session numbers are ordered by date.</p>
      </section>
      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">Previous Sessions</h2><div className="mt-4 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left text-slate-500"><th className="p-2">Date</th><th className="p-2">Patient</th><th className="p-2">Session</th><th className="p-2">Status</th><th className="p-2">Fee</th></tr></thead><tbody>{(visits??[]).map(v=><tr key={v.id} className="border-b"><td className="p-2">{v.visit_date}</td><td className="p-2">{(v.patients as {full_name?:string,patient_code?:string}|null)?.full_name ?? "—"}<span className="block text-xs text-slate-500">{(v.patients as {patient_code?:string}|null)?.patient_code}</span></td><td className="p-2">{v.session_number??"—"}</td><td className="p-2">{v.attendance_status}</td><td className="p-2">₹{Number(v.fee??0).toFixed(2)}</td></tr>)}</tbody></table>{!visits?.length && <p className="py-8 text-center text-slate-500">No sessions recorded yet.</p>}</div></section>
    </div>
  </div></main>;
}
