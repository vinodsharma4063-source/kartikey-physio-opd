import Link from "next/link";
import { requireUser } from "@/lib/auth";
import PaymentEntryForm from "./payment-entry-form";

async function allRows<T>(query:{range:(from:number,to:number)=>PromiseLike<{data:T[]|null;error:{message:string}|null}>}){
 const rows:T[]=[];for(let from=0;;from+=1000){const {data,error}=await query.range(from,from+999);if(error)throw new Error(error.message);rows.push(...(data??[]));if(!data||data.length<1000)return rows;}
}
export default async function PaymentsPage() {
 const {supabase}=await requireUser();
 const [patients,payments,homeVisits,opdVisits,packages]=await Promise.all([
  allRows(supabase.from("patients").select("id,patient_code,full_name").order("full_name")),
  allRows(supabase.from("payments").select("id,patient_id,amount,payment_method,payment_date,payment_category,notes,visit_id,package_id,home_visit_id,patients(full_name,patient_code)").order("payment_date",{ascending:false})),
  allRows(supabase.from("home_visits").select("id,patient_id,visit_date,status").order("visit_date",{ascending:false})),
  allRows(supabase.from("visits").select("id,patient_id,visit_date,session_number,attendance_status").order("visit_date",{ascending:false})),
  allRows(supabase.from("packages").select("id,patient_id,package_name").order("created_at",{ascending:false}))
 ]);
 return <main className="min-h-screen p-5 sm:p-8"><div className="mx-auto max-w-6xl"><Link href="/dashboard" className="text-sm font-semibold text-blue-700">← Dashboard</Link><h1 className="mt-4 text-2xl font-bold">Payment Management</h1>
  <div className="mt-6 grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
   <section className="h-fit rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">New Payment</h2><PaymentEntryForm patients={patients} visits={opdVisits} packages={packages} homeVisits={homeVisits}/></section>
   <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">Payment History</h2><div className="mt-4 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left text-slate-500"><th className="p-2">Date</th><th className="p-2">Patient</th><th className="p-2">Category / Link</th><th className="p-2">Payment Method</th><th className="p-2">Amount</th></tr></thead><tbody>{payments.map(p=><tr key={p.id} className="border-b"><td className="p-2">{new Date(p.payment_date??"").toLocaleDateString("en-IN",{timeZone:"Asia/Kolkata"})}</td><td className="p-2">{(p.patients as {full_name?:string}|null)?.full_name??"—"}</td><td className="p-2">{p.payment_category==="home_visit"?"Home Visit":p.visit_id?"OPD Session #"+p.visit_id:p.package_id?"Package #"+p.package_id:"Clinic (Unlinked)"}</td><td className="p-2">{p.payment_method}</td><td className="p-2 font-semibold">₹{Number(p.amount).toFixed(2)}</td></tr>)}</tbody></table>{!payments.length&&<p className="py-8 text-center text-slate-500">No payment records yet.</p>}</div></section>
  </div>
 </div></main>;
}
