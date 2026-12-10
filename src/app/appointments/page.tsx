import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { addAppointment } from "@/app/actions";
export default async function AppointmentsPage(){
 const {supabase}=await requireUser();
 const {data,error}=await supabase.from("appointments").select("*").order("appointment_at",{ascending:true}).limit(200);
 return <main className="min-h-screen p-5 sm:p-8"><div className="mx-auto max-w-5xl"><Link href="/dashboard" className="text-sm font-semibold text-blue-700">← डैशबोर्ड</Link><h1 className="mt-4 text-2xl font-bold">अपॉइंटमेंट</h1>
 <section className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">नई अपॉइंटमेंट</h2><form action={addAppointment} className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-sm">मरीज का नाम<input name="patient_name" required className="mt-1 w-full rounded-lg border p-2"/></label><label className="text-sm">मोबाइल<input name="phone" className="mt-1 w-full rounded-lg border p-2"/></label><label className="text-sm">तारीख और समय<input name="appointment_at" type="datetime-local" required className="mt-1 w-full rounded-lg border p-2"/></label><label className="text-sm">कारण<input name="reason" className="mt-1 w-full rounded-lg border p-2"/></label><div className="sm:col-span-2"><button className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white">अपॉइंटमेंट सेव करें</button></div></form></section>
 <section className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">आने वाली / पिछली अपॉइंटमेंट</h2>{error?<p className="mt-4 text-rose-700">{error.message}</p>:<div className="mt-4 divide-y">{(data??[]).map(a=><div key={a.id} className="flex flex-wrap justify-between gap-2 py-3"><div><b>{a.patient_name}</b><p className="text-sm text-slate-500">{a.phone??""} · {a.reason??""}</p></div><div className="text-right text-sm">{new Date(a.appointment_at).toLocaleString("en-IN")}<p className="text-slate-500">{a.status}</p></div></div>)}</div>}</section>
 </div></main>;
}
