import Link from "next/link";
import { clinic } from "@/lib/clinic";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <Link href="/" className="text-sm font-medium text-blue-700">← Back to clinic home</Link>
        <h1 className="mt-6 text-2xl font-bold text-slate-900">Clinic Staff Login</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">{clinic.name}</p>
        <div className="mt-6 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          Authentication setup is pending connection to the clinic's Supabase project. No password is collected on this development screen.
        </div>
      </section>
    </main>
  );
}
