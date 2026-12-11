import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { addPatient } from "@/app/actions";

type Props = { searchParams: Promise<{ q?: string }> };
export default async function PatientsPage({ searchParams }: Props) {
  const { supabase } = await requireUser();
  const { q = "" } = await searchParams;
  let query = supabase.from("patients").select("id,patient_code,full_name,phone,age,gender,diagnosis,created_at").order("created_at", { ascending: false }).limit(100);
  if (q.trim()) query = query.or(`full_name.ilike.%${q.trim()}%,patient_code.ilike.%${q.trim()}%,phone.ilike.%${q.trim()}%`);
  const { data, error } = await query;
  return <main className="min-h-screen p-5 sm:p-8"><div className="mx-auto max-w-6xl">
    <Link href="/dashboard" className="text-sm font-semibold text-blue-700">← Dashboard</Link>
    <h1 className="mt-4 text-2xl font-bold">Patient Management</h1>
    <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <form className="mb-5 flex gap-2"><input name="q" defaultValue={q} placeholder="Search by name, patient code or mobile" className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2"/><button className="rounded-lg bg-slate-800 px-4 py-2 text-white">Search</button></form>
        {error ? <p className="text-rose-700">Could not load data: {error.message}</p> : <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b text-slate-500"><th className="p-2">Code</th><th className="p-2">Patient</th><th className="p-2">Mobile</th><th className="p-2">Diagnosis</th></tr></thead><tbody>{(data ?? []).map((p) => <tr key={p.id} className="border-b last:border-0"><td className="p-2 font-semibold">{p.patient_code ?? "—"}</td><td className="p-2"><Link className="text-blue-700 hover:underline" href={`/patients/${p.id}`}>{p.full_name}</Link><span className="block text-xs text-slate-500">{p.age ?? "—"} · {p.gender ?? "—"}</span></td><td className="p-2">{p.phone ?? "—"}</td><td className="p-2">{p.diagnosis ?? "—"}</td></tr>)}</tbody></table>{!data?.length && <p className="py-8 text-center text-sm text-slate-500">अभी कोई Patient नहीं मिला।</p>}</div>}
      </section>
      <section className="h-fit rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="text-lg font-bold">नया Patient जोड़ें</h2>
        <form action={addPatient} className="mt-4 space-y-3">
          <label className="block text-sm">Full Name *<input name="full_name" required minLength={2} className="mt-1 w-full rounded-lg border p-2"/></label>
          <label className="block text-sm">Mobile<input name="phone" inputMode="tel" className="mt-1 w-full rounded-lg border p-2"/></label>
          <div className="grid grid-cols-2 gap-2"><label className="text-sm">Age<input name="age" type="number" min="0" max="120" className="mt-1 w-full rounded-lg border p-2"/></label><label className="text-sm">Gender<select name="gender" className="mt-1 w-full rounded-lg border p-2"><option value="">Select</option><option>Male</option><option>Female</option><option>Other</option></select></label></div>
          <label className="block text-sm">Diagnosis<input name="diagnosis" className="mt-1 w-full rounded-lg border p-2"/></label>
          <label className="block text-sm">Address<textarea name="address" rows={2} className="mt-1 w-full rounded-lg border p-2"/></label>
          <label className="block text-sm">Medical History<textarea name="medical_history" rows={2} className="mt-1 w-full rounded-lg border p-2"/></label>
          <button className="w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white">Patient Save करें</button>
        </form>
      </section>
    </div>
  </div></main>;
}
