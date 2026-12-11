import Link from "next/link";
import { requireUser } from "@/lib/auth";
type Props={searchParams:Promise<{q?:string;page?:string}>};
const PAGE_SIZE=50;
const safeSearch=(value:string)=>value.trim().replace(/[^\\p{L}\\p{N}\\s+\\-]/gu,"").slice(0,80).trim();
export default async function BillingPage({searchParams}:Props){
 const {supabase}=await requireUser();
 const params=await searchParams;
 const q=safeSearch(params.q??"");
 const page=/^\\d+$/.test(params.page??"")?Math.max(1,Number(params.page)):1;
 let query=supabase.from("patients").select("id,patient_code,full_name,phone,diagnosis",{count:"exact"}).order("full_name");
 if(q) query=query.or(`full_name.ilike.%${q}%,patient_code.ilike.%${q}%,phone.ilike.%${q}%`);
 const {data,error,count}=await query.range((page-1)*PAGE_SIZE,page*PAGE_SIZE-1);
 const totalPages=Math.max(1,Math.ceil((count??0)/PAGE_SIZE));
 return <main className="min-h-screen p-5 sm:p-8"><div className="mx-auto max-w-6xl"><Link href="/dashboard" className="text-sm font-semibold text-blue-700">← Dashboard</Link><h1 className="mt-4 text-2xl font-bold">Patient Bills & Invoices</h1>
 <section className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><form className="flex flex-wrap gap-2"><input name="q" defaultValue={q} placeholder="Search by patient name, code or mobile" className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2"/><button className="rounded-lg bg-slate-800 px-4 py-2 text-white">Search</button></form>
 {error?<p className="mt-4 text-rose-700">{error.message}</p>:<div className="mt-5 divide-y">{(data??[]).map(p=><article key={p.id} className="grid gap-3 py-4 lg:grid-cols-[1fr_auto] lg:items-center"><div><Link href={`/patients/${p.id}`} className="font-semibold text-blue-700 hover:underline">{p.full_name}</Link><p className="mt-1 text-xs text-slate-500">{p.patient_code??"—"} · {p.phone??"No phone number"} · {p.diagnosis??"No diagnosis"}</p></div><div className="flex flex-wrap gap-2"><a href={`/api/billing/patient/${p.id}`} className="rounded-lg bg-blue-700 px-3 py-2 text-sm font-semibold text-white">Complete Bill PDF</a><form action={`/api/billing/patient/${p.id}`} method="get" className="flex flex-wrap items-center gap-2"><input name="from" type="date" required aria-label="From date" className="rounded-lg border p-2 text-sm"/><input name="to" type="date" required aria-label="To date" className="rounded-lg border p-2 text-sm"/><button className="rounded-lg border border-blue-700 px-3 py-2 text-sm font-semibold text-blue-700">Date-to-Date PDF</button></form></div></article>)}</div>}
 <div className="mt-4 flex items-center justify-between text-sm"><span className="text-slate-500">Total: {count??0} · Page {page} of {totalPages}</span><div className="flex gap-2">{page>1&&<Link className="rounded-lg border px-3 py-2" href={`/billing?q=${encodeURIComponent(q)}&page=${page-1}`}>Previous</Link>}{page<totalPages&&<Link className="rounded-lg border px-3 py-2" href={`/billing?q=${encodeURIComponent(q)}&page=${page+1}`}>Next</Link>}</div></div>
 </section></div></main>;
}
