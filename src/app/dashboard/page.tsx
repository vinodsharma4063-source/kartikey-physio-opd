import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { clinic, navigation } from "@/lib/clinic";

const indiaDate = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
async function allRows<T>(query: { range: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }> }) {
  const rows: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await query.range(from, from + 999);
    if (error) throw new Error(error.message);
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) return rows;
  }
}

export default async function DashboardPage() {
  const { supabase, user } = await requireUser();
  const today = indiaDate();
  const [year, month, day] = today.split("-").map(Number);
  const tomorrow = new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10);
  const [{ count: patientCount }, { count: visitCount }, payments, { count: appointmentCount }] = await Promise.all([
    supabase.from("patients").select("id", { count: "exact", head: true }),
    supabase.from("visits").select("id", { count: "exact", head: true }).eq("visit_date", today),
    allRows(supabase.from("payments").select("amount,payment_category").gte("payment_date", today + "T00:00:00+05:30").lt("payment_date", tomorrow + "T00:00:00+05:30").order("payment_date").order("id")),
    supabase.from("appointments").select("id", { count: "exact", head: true }).gte("appointment_at", new Date(today + "T00:00:00+05:30").toISOString()).lt("appointment_at", new Date(tomorrow + "T00:00:00+05:30").toISOString()).neq("status", "Cancelled")
  ]);
  const clinicToday = payments.filter(p => p.payment_category !== "home_visit").reduce((s,p)=>s+Number(p.amount),0);
  const homeToday = payments.filter(p => p.payment_category === "home_visit").reduce((s,p)=>s+Number(p.amount),0);
  return <main className="min-h-screen p-5 sm:p-8"><div className="mx-auto max-w-6xl">
    <header className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-semibold text-teal-700">CLINIC MANAGEMENT</p><h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">Welcome, {user.email}</h1><p className="mt-2 text-sm text-slate-600">{clinic.name}</p></div><form action="/auth/signout" method="post"><button className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold">Logout</button></form></header>
    <section className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[["Total Patients",String(patientCount??0)],["Today's OPD Sessions",String(visitCount??0)],["Today's Clinic Collection","₹"+clinicToday.toFixed(2)],["Today's Home Visit Collection","₹"+homeToday.toFixed(2)]].map(([label,value])=><div key={label} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold text-slate-900">{value}</p></div>)}</section>
    <section className="mt-7 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-lg font-bold">Clinic Shortcuts</h2><p className="mt-1 text-sm text-slate-500">Quick access to patients, OPD, billing and reports</p></div><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">Today&apos;s Appointments: {appointmentCount??0}</span></div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{navigation.map((item)=><Link key={item.href} href={item.href} className="rounded-xl border border-slate-200 p-4 transition hover:border-blue-400 hover:bg-blue-50"><span className="block font-semibold text-slate-900">{item.label}</span><span className="mt-1 block text-xs text-slate-500">{item.label}</span></Link>)}</div>
    </section>
  </div></main>;
}
