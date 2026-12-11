import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { navigation } from "@/lib/clinic";

const descriptions: Record<string, string> = {
  patients: "Patient registration, patient details, search and treatment history.",
  opd: "Daily attendance, date-wise sessions, treatments and session fees.",
  billing: "Single-session, date-range and complete patient bill PDFs.",
  payments: "Payment entries, payment history and outstanding balances.",
  "home-visits": "Home visit scheduling, fees and separate income records.",
  appointments: "Patient appointments and follow-ups.",
  exercises: "Hindi exercise content organized by diagnosis and rehabilitation phase.",
  reports: "Monthly clinic income, home visit income and total collections.",
  settings: "Clinic profile, staff and app settings."
};

type Props = { params: Promise<{ module: string }> };

export default async function ModulePage({ params }: Props) {
  await requireUser();
  const { module } = await params;
  const item = navigation.find((entry) => entry.href === "/" + module);
  if (!item || module === "dashboard") notFound();

  return <main className="min-h-screen p-5 sm:p-8">
    <div className="mx-auto max-w-5xl">
      <Link href="/dashboard" className="text-sm font-semibold text-blue-700">← Back to Dashboard</Link>
      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold text-teal-700">Kartikey Clinic Management</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{item.label}</h1>
        <p className="mt-3 max-w-2xl leading-7 text-slate-600">{descriptions[module]}</p>
        <div className="mt-7 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <h2 className="font-semibold text-amber-950">Module Under Development</h2>
          <p className="mt-2 text-sm leading-6 text-amber-900">This module is being prepared. To protect clinic data, record access remains disabled until the database schema and Row Level Security (RLS) have been verified.</p>
        </div>
      </section>
    </div>
  </main>;
}
