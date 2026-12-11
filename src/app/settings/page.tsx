import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { clinic } from "@/lib/clinic";
import BackupPreview from "./backup-preview";
export default async function SettingsPage() {
  const { supabase, user } = await requireUser();
  const { data: profile } = await supabase.from("user_profiles").select("full_name,role").eq("user_id",user.id).maybeSingle();
  return <main className="min-h-screen p-5 sm:p-8"><div className="mx-auto max-w-4xl"><Link href="/dashboard" className="text-sm font-semibold text-blue-700">← Dashboard</Link><h1 className="mt-4 text-2xl font-bold">Clinic Settings</h1>
    <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">Clinic Profile</h2><dl className="mt-4 grid gap-3 sm:grid-cols-2">{Object.entries({"Clinic Name":clinic.name,"Address":clinic.address,"Physiotherapist":clinic.physiotherapist,"Qualification":clinic.qualification,"Council":clinic.registrationAuthority,"Registration":clinic.registrationNumber,"Mobile":clinic.mobile}).map(([k,v])=><div key={k} className="rounded-lg bg-slate-50 p-3"><dt className="text-xs text-slate-500">{k}</dt><dd className="mt-1 text-sm font-medium">{v}</dd></div>)}</dl></section>
    <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">Login Account</h2><p className="mt-2 text-sm text-slate-600">Email: {user.email}</p><p className="mt-1 text-sm text-slate-600">Name: {profile?.full_name??"—"} · भूमिका: {profile?.role??"Profile not assigned"}</p></section>
    <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">Data Backup</h2><p className="mt-2 text-sm leading-6 text-slate-600">Download a JSON backup of all available clinic records. Store this file in a safe and private location.</p>{profile?.role === "owner" ? <Link href="/api/backup/export" prefetch={false} className="mt-4 inline-flex rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white">Download JSON Backup</Link> : <p className="mt-3 text-sm text-amber-700">For security, only the Owner account can download backups.</p>}{profile?.role === "owner" && <BackupPreview />}</section>
  </div></main>;
}
