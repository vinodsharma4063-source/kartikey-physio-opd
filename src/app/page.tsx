import Link from "next/link";
import { clinic } from "@/lib/clinic";

export default function HomePage() {
  return (
    <main className="min-h-screen px-5 py-12 sm:px-8">
      <section className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-12">
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-700 text-2xl font-bold text-white">K+</div>
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">Clinic Management & Rehabilitation</p>
        <h1 className="max-w-3xl text-3xl font-bold leading-tight text-slate-900 sm:text-4xl">{clinic.name}</h1>
        <p className="mt-3 text-lg text-slate-600">{clinic.hindiName}</p>
        <div className="mt-7 space-y-2 text-sm text-slate-600">
          <p>{clinic.address}</p>
          <p className="font-medium text-slate-800">{clinic.physiotherapist}</p>
          <p>{clinic.registrationAuthority} · Reg. No. {clinic.registrationNumber}</p>
          <p>Mobile: {clinic.mobile}</p>
        </div>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link className="rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800" href="/login">Open Clinic Login</Link>
          <span className="rounded-xl border border-slate-200 px-5 py-3 text-sm text-slate-600">Secure staff access</span>
        </div>
        <p className="mt-8 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          Development build: patient records and live clinic services are not connected on this screen. Production access will be enabled only after database, access policies, and deployment checks are verified.
        </p>
      </section>
    </main>
  );
}
