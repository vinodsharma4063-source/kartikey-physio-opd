import Link from "next/link";
import { clinic } from "@/lib/clinic";

function DoctorLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`relative flex shrink-0 items-center justify-center rounded-2xl border border-white/50 bg-white/95 text-blue-800 shadow-lg ${compact ? "h-14 w-14" : "h-20 w-20"}`} aria-label="Dr. Vinod Sharma physiotherapy logo">
      <svg viewBox="0 0 80 80" className="absolute inset-0 h-full w-full p-2" role="img" aria-hidden="true">
        <circle cx="40" cy="40" r="34" fill="none" stroke="#0f766e" strokeWidth="2.5" />
        <path d="M40 10v9M40 61v9M10 40h9M61 40h9" stroke="#0f766e" strokeWidth="2" strokeLinecap="round" />
        <path d="M40 23c-5 5 5 7 0 12s-5 7 0 11 5 7 0 11" fill="none" stroke="#0f766e" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M31 29h18M29 38h22M31 47h18" stroke="#0f766e" strokeWidth="1.8" strokeLinecap="round" opacity=".65" />
      </svg>
      <span className={`relative z-10 rounded-lg bg-white/90 px-1 font-black tracking-tight ${compact ? "text-xl" : "text-2xl"}`}>Dr.</span>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-8 sm:py-12">
      <section className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xl shadow-slate-200/70">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#123cbd] via-[#0759c8] to-[#087e78] px-6 py-9 text-white sm:px-12 sm:py-12 lg:px-14">
          <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-40 right-1/4 h-96 w-96 rounded-full border border-white/10" />
          <div className="relative flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <DoctorLogo />
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-100">Professional Physiotherapy Care</p>
                <p className="mt-1 text-sm font-medium text-white/80">Dr. Vinod Sharma · BPT/029</p>
              </div>
            </div>
            <span className="rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-white/90">CLINIC MANAGEMENT & REHABILITATION</span>
          </div>
          <div className="relative mt-10 grid items-center gap-9 lg:grid-cols-[1.3fr_.7fr]">
            <div>
              <h1 className="max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[3.25rem]">{clinic.name}</h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-blue-50 sm:text-lg">Personalized physiotherapy, rehabilitation and patient-focused care in Lalkuan, Uttarakhand.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/login" className="inline-flex min-h-12 items-center justify-center rounded-xl px-6 py-3 text-sm font-extrabold shadow-lg transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" style={{ backgroundColor: "#ffffff", color: "#123cbd" }}>Clinic Staff Login <span className="ml-2" aria-hidden="true">→</span></Link>
                <a href="#clinic-information" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20">Clinic Information</a>
              </div>
            </div>
            <div className="hidden justify-center lg:flex">
              <div className="rounded-[2rem] border border-white/20 bg-white/10 p-7 text-center shadow-2xl backdrop-blur-sm">
                <DoctorLogo />
                <p className="mt-4 text-lg font-bold">Dr. Vinod Sharma</p>
                <p className="mt-1 text-sm text-cyan-100">Physiotherapist · BPT/029</p>
                <div className="mx-auto mt-4 h-px w-24 bg-white/30" />
                <p className="mt-3 text-xs font-medium uppercase tracking-widest text-white/80">Care · Recovery · Mobility</p>
              </div>
            </div>
          </div>
        </div>

        <div id="clinic-information" className="grid gap-6 px-6 py-8 sm:px-10 sm:py-10 lg:grid-cols-[1.1fr_.9fr] lg:gap-10">
          <section>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 21s7-4.4 7-11V5l-7-3-7 3v5c0 6.6 7 11 7 11Z"/><path d="M9 12h6M12 9v6"/></svg></div>
              <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">Visit Us</p><h2 className="text-xl font-bold text-slate-900">Clinic Information</h2></div>
            </div>
            <div className="mt-6 space-y-5">
              <div className="flex gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg></span>
                <div><h3 className="font-semibold text-slate-900">Clinic Address</h3><p className="mt-1 text-sm leading-6 text-slate-600">{clinic.address}</p></div>
              </div>
              <div className="flex gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0"/></svg></span>
                <div><h3 className="font-semibold text-slate-900">Consulting Physiotherapist</h3><p className="mt-1 text-sm font-semibold text-slate-800">{clinic.physiotherapist}</p><p className="mt-1 text-sm text-slate-600">{clinic.qualification}</p></div>
              </div>
              <div className="flex gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3 4 6v5c0 5 3.5 8 8 10 4.5-2 8-5 8-10V6l-8-3Z"/><path d="m8.5 12 2.2 2.2 4.8-5"/></svg></span>
                <div><h3 className="font-semibold text-slate-900">Professional Registration</h3><p className="mt-1 text-sm leading-6 text-slate-600">{clinic.registrationAuthority}</p><p className="text-sm text-slate-600">Registration No.: <strong className="font-extrabold text-slate-900">{clinic.registrationNumber}</strong></p></div>
              </div>
            </div>
          </section>

          <aside className="rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-teal-50 p-6 sm:p-7">
            <div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-700 text-white shadow-md"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h4"/></svg></div><div><p className="text-xs font-bold uppercase tracking-[0.15em] text-teal-700">Private Access</p><h2 className="text-lg font-bold text-slate-900">Secure Clinic Portal</h2></div></div>
            <p className="mt-5 text-sm leading-7 text-slate-600">Authorized clinic staff can securely access patient records, OPD sessions, payments, billing and monthly collection reports after signing in.</p>
            <div className="mt-5 rounded-2xl border border-white bg-white/80 p-4">
              <div className="flex items-start gap-3"><svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg><p className="text-xs leading-5 text-slate-500">This portal is intended for authorized clinic use only. Please keep your login credentials private and secure.</p></div>
            </div>
            <Link href="/login" className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-blue-800">Access Secure Portal <span className="ml-2" aria-hidden="true">→</span></Link>
          </aside>
        </div>
        <footer className="border-t border-slate-100 bg-slate-50/80 px-6 py-5 text-center text-xs text-slate-500 sm:px-10">© {new Date().getFullYear()} {clinic.name}. All rights reserved.</footer>
      </section>
    </main>
  );
}
