import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { addPackage } from "@/app/actions";
export default async function PackagesPage(){
 const {supabase}=await requireUser();
 const [{data:patients},{data:packages,error}]=await Promise.all([
  supabase.from("patients").select("id,patient_code,full_name").order("full_name").limit(500),
  supabase.from("packages").select("id,package_name,total_sessions,completed_sessions,package_amount,start_date,patients(full_name,patient_code)").order("created_at",{ascending:false}).limit(200)
 ]);
 return <main className="min-h-screen p-5 sm:p-8"><div className="mx-auto max-w-6xl"><Link href="/dashboard" className="text-sm font-semibold text-blue-700">← Dashboard</Link><h1 className="mt-4 text-2xl font-bold">Physiotherapy Packages</h1>
 <div className="mt-6 grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]"><section className="h-fit rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">Create New Package</h2><form action={addPackage} className="mt-4 space-y-3">
 <label className="block text-sm">Patient<select name="patient_id" required className="mt-1 w-full rounded-lg border p-2"><option value="">Patient Select</option>{(patients??[]).map(p=><option key={p.id} value={p.id}>{p.patient_code} — {p.full_name}</option>)}</select></label>
 <label className="block text-sm">Package Name<input name="package_name" required minLength={2} placeholder="e.g. 10 Sessions Package" className="mt-1 w-full rounded-lg border p-2"/></label>
 <label className="block text-sm">Total Sessions<input name="total_sessions" type="number" min="1" max="500" required className="mt-1 w-full rounded-lg border p-2"/></label>
 <label className="block text-sm">Package Amount ₹<input name="package_amount" type="number" min="0" step="0.01" required className="mt-1 w-full rounded-lg border p-2"/></label>
 <label className="block text-sm">Start Date<input name="start_date" type="date" defaultValue={new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata"}).format(new Date())} className="mt-1 w-full rounded-lg border p-2"/></label>
 <button className="w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white">Save Package</button></form></section>
 <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">Patient Packages</h2>{error?<p className="mt-4 text-rose-700">{error.message}</p>:<div className="mt-4 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left text-slate-500"><th className="p-2">Patient</th><th className="p-2">Package</th><th className="p-2">Session</th><th className="p-2">Amount</th><th className="p-2">Start Date</th></tr></thead><tbody>{(packages??[]).map(p=><tr key={p.id} className="border-b"><td className="p-2">{(p.patients as {full_name?:string,patient_code?:string}|null)?.full_name??"—"}</td><td className="p-2">{p.package_name}</td><td className="p-2">{p.completed_sessions??0} / {p.total_sessions}</td><td className="p-2">₹{Number(p.package_amount).toFixed(2)}</td><td className="p-2">{p.start_date??"—"}</td></tr>)}</tbody></table>{!packages?.length&&<p className="py-8 text-center text-slate-500">No packages yet.</p>}</div>}</section></div>
 </div></main>;
}
