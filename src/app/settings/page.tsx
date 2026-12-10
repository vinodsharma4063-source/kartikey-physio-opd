import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { clinic } from "@/lib/clinic";
import BackupPreview from "./backup-preview";
export default async function SettingsPage() {
  const { supabase, user } = await requireUser();
  const { data: profile } = await supabase.from("user_profiles").select("full_name,role").eq("user_id",user.id).maybeSingle();
  return <main className="min-h-screen p-5 sm:p-8"><div className="mx-auto max-w-4xl"><Link href="/dashboard" className="text-sm font-semibold text-blue-700">← डैशबोर्ड</Link><h1 className="mt-4 text-2xl font-bold">क्लिनिक सेटिंग्स</h1>
    <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">क्लिनिक प्रोफाइल</h2><dl className="mt-4 grid gap-3 sm:grid-cols-2">{Object.entries({"क्लिनिक नाम":clinic.name,"हिंदी नाम":clinic.hindiName,"पता":clinic.address,"फिजियोथेरेपिस्ट":clinic.physiotherapist,"योग्यता":clinic.qualification,"काउंसिल":clinic.registrationAuthority,"रजिस्ट्रेशन":clinic.registrationNumber,"मोबाइल":clinic.mobile}).map(([k,v])=><div key={k} className="rounded-lg bg-slate-50 p-3"><dt className="text-xs text-slate-500">{k}</dt><dd className="mt-1 text-sm font-medium">{v}</dd></div>)}</dl></section>
    <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">लॉगिन अकाउंट</h2><p className="mt-2 text-sm text-slate-600">ईमेल: {user.email}</p><p className="mt-1 text-sm text-slate-600">नाम: {profile?.full_name??"—"} · भूमिका: {profile?.role??"Profile not assigned"}</p></section>
    <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><h2 className="font-bold">डेटा बैकअप</h2><p className="mt-2 text-sm leading-6 text-slate-600">सभी उपलब्ध क्लिनिक रिकॉर्ड का JSON बैकअप डाउनलोड करें। इस फ़ाइल को सुरक्षित और निजी जगह पर रखें।</p>{profile?.role === "owner" ? <Link href="/api/backup/export" prefetch={false} className="mt-4 inline-flex rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white">JSON बैकअप डाउनलोड</Link> : <p className="mt-3 text-sm text-amber-700">सुरक्षा के लिए बैकअप केवल Owner अकाउंट से डाउनलोड किया जा सकता है।</p>}{profile?.role === "owner" && <BackupPreview />}</section>
  </div></main>;
}
