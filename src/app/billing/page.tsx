import Link from "next/link";
import { requireUser } from "@/lib/auth";
type Props={searchParams:Promise<{q?:string}>};
export default async function BillingPage({searchParams}:Props){
 const {supabase}=await requireUser();
 const {q=""}=await searchParams;
 let query=supabase.from("patients").select("id,patient_code,full_name,phone,diagnosis").order("full_name").limit(200);
 if(q.trim()) query=query.or(`full_name.ilike.%${q.trim()}%,patient_code.ilike.%${q.trim()}%,phone.ilike.%${q.trim()}%`);
 const {data,error}=await query;
 return <main className="min-h-screen p-5 sm:p-8"><div className="mx-auto max-w-6xl"><Link href="/dashboard" className="text-sm font-semibold text-blue-700">← Dashboard</Link><h1 className="mt-4 text-2xl font-bold">Patient Bills & Invoices</h1>
 <section className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><form className="flex flex-wrap gap-2"><input name="q" defaultValue={q} placeholder="Search by patient name, code or mobile" className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2"/><button className="rounded-lg bg-slate-800 px-4 py-2 text-white">Search</button></form>
 {error?<p className="mt-4 text-rose-700">{error.message}</p>:<div className="mt-5 divide-y">{(data??[]).map(p=><article key={p.id} className="grid gap-3 py-4 lg:grid-cols-[1fr_auto] lg:items-center"><div><Link href={`/patients/${p.id}`} className="font-semibold text-blue-700 hover:underline">{p.full_name}</Link><p className="mt-1 text-xs text-slate-500">{p.patient_code??"—"} · {p.phone??"No phone number"} · {p.diagnosis??"No diagnosis"}</p></div><div className="flex flex-wrap gap-2"><a href={`/api/billing/patient/${p.id}`} className="rounded-lg bg-blue-700 px-3 py-2 text-sm font-semibold text-white">Complete Bill PDF</a><form action={`/api/billing/patient/${p.id}`} method="get" className="flex flex-wrap items-center gap-2"><input name="from" type="date" required aria-label="From date" className="rounded-lg border p-2 text-sm"/><input name="to" type="date" required aria-label="To date" className="rounded-lg border p-2 text-sm"/><button className="rounded-lg border border-blue-700 px-3 py-2 text-sm font-semibold text-blue-700">Date-to-Date PDF</button></form></div></article>)}{!data?.length&&<p className="py-8 text-center text-sm text-slate-500">No patients found.</p>}</div>}</section>
 </div></main>;
}
