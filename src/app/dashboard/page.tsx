import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { clinic, navigation } from "@/lib/clinic";
export default async function DashboardPage() {
  const { user } = await requireUser();
  return <main className="min-h-screen p-5 sm:p-8"><div className="mx-auto max-w-6xl">
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div><p className="text-sm font-semibold text-teal-700">क्लिनिक प्रबंधन</p><h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">नमस्ते, {user.email}</h1><p className="mt-2 text-sm text-slate-600">{clinic.name}</p></div>
      <form action="/auth/signout" method="post"><button className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold">लॉगआउट</button></form>
    </header>
    <section className="mt-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="text-lg font-bold">क्लिनिक शॉर्टकट</h2><p className="mt-1 text-sm text-slate-500">मरीज, ओपीडी, बिलिंग और रिपोर्ट मॉड्यूल</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{navigation.map((item) => <Link key={item.href} href={item.href} className="rounded-xl border border-slate-200 p-4 transition hover:border-blue-400 hover:bg-blue-50"><span className="block font-semibold text-slate-900">{item.labelHi}</span><span className="mt-1 block text-xs text-slate-500">{item.label}</span></Link>)}</div>
    </section>
    <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">डेटाबेस टेबल और role-based RLS सत्यापन पूरा होने तक मरीजों का लाइव डेटा मॉड्यूल बंद है।</p>
  </div></main>;
}
