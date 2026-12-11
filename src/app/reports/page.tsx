import Link from "next/link";
import { requireUser } from "@/lib/auth";
type Props={searchParams:Promise<{month?:string}>};
const currentIndiaMonth=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata"}).format(new Date()).slice(0,7);
async function allRows<T>(query:{range:(from:number,to:number)=>PromiseLike<{data:T[]|null;error:{message:string}|null}>}){
 const rows:T[]=[];
 for(let from=0;;from+=1000){const {data,error}=await query.range(from,from+999);if(error)throw new Error(error.message);rows.push(...(data??[]));if(!data||data.length<1000)return rows;}
}
export default async function ReportsPage({searchParams}:Props){
 const {supabase}=await requireUser();
 const {month=currentIndiaMonth()}=await searchParams;
 const safeMonth=/^\d{4}-(0[1-9]|1[0-2])$/.test(month)?month:currentIndiaMonth();
 const start=safeMonth+"-01";
 const end=new Date(Date.UTC(Number(safeMonth.slice(0,4)),Number(safeMonth.slice(5,7)),1)).toISOString().slice(0,10);
 let data:{amount:number|string;payment_category:string;payment_date:string|null}[]=[];
 let error:{message:string}|null=null;
 try{data=await allRows(supabase.from("payments").select("amount,payment_category,payment_date").gte("payment_date",start+"T00:00:00+05:30").lt("payment_date",end+"T00:00:00+05:30").order("payment_date"));}catch(e){error={message:e instanceof Error?e.message:"Could not load payment report."};}
 const clinic=data.filter(p=>p.payment_category!=="home_visit").reduce((s,p)=>s+Number(p.amount),0);
 const home=data.filter(p=>p.payment_category==="home_visit").reduce((s,p)=>s+Number(p.amount),0);
 const total=clinic+home;
 return <main className="min-h-screen p-5 sm:p-8"><div className="mx-auto max-w-5xl"><Link href="/dashboard" className="text-sm font-semibold text-blue-700">← Dashboard</Link><h1 className="mt-4 text-2xl font-bold">Monthly Collection Report</h1>
 <form className="mt-5 flex flex-wrap items-end gap-3 rounded-xl bg-white p-4 shadow-sm"><label className="text-sm">Month<input name="month" type="month" defaultValue={safeMonth} className="mt-1 block rounded-lg border p-2"/></label><button className="rounded-lg bg-blue-700 px-4 py-2 text-white">View Report</button><a href={`/api/reports/monthly?month=${safeMonth}`} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold">Download Excel</a></form>
 {error&&<p className="mt-4 text-rose-700">{error.message}</p>}
 <section className="mt-6 grid gap-4 sm:grid-cols-3"><div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><p className="text-sm text-slate-500">Clinic Collection</p><p className="mt-2 text-2xl font-bold">₹{clinic.toFixed(2)}</p></div><div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><p className="text-sm text-slate-500">Home Visit Collection</p><p className="mt-2 text-2xl font-bold">₹{home.toFixed(2)}</p></div><div className="rounded-2xl bg-blue-700 p-5 text-white shadow-sm"><p className="text-sm text-blue-100">Total Collection</p><p className="mt-2 text-2xl font-bold">₹{total.toFixed(2)}</p></div></section>
 <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">This report is based on payments actually received during the selected month (payment date, IST). Outstanding session fees are not counted as collected payments.</p>
 </div></main>;
}
