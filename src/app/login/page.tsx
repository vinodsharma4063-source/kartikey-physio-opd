import Link from "next/link";
import { signInWithPassword, requestPasswordReset } from "./actions";
import { clinic } from "@/lib/clinic";
import LoginSubmitButton from "./submit-button";

type Props = { searchParams: Promise<{ error?: string; message?: string }> };
const messages: Record<string, string> = {
  missing_fields: "Enter your email and password.",
  missing_email: "Enter your email to reset your password.",
  invalid_credentials: "Incorrect login details. Please try again.",
  auth_callback: "Login could not be completed. Please try again.",
  reset_failed: "Could not send the reset email. Check the Supabase Auth email settings."
};

export default async function LoginPage({ searchParams }: Props) {
  const { error, message } = await searchParams;
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-slate-900 shadow-xl">
        <Link href="/" className="text-sm font-semibold text-blue-700 hover:underline">← Clinic Home</Link>
        <div className="mt-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-700 text-2xl font-extrabold text-white shadow-md">K+</div>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">Clinic Staff Login</h1>
        <p className="mt-2 text-sm text-slate-600">{clinic.name}</p>
        {error && <p role="alert" className="mt-5 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{messages[error] ?? "There was a problem signing in."}</p>}
        {message === "reset_sent" && <p role="status" className="mt-5 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">If this email is registered, a password reset link has been sent. Check your inbox and spam folder.</p>}
        {message === "password_updated" && <p role="status" className="mt-5 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">Password updated. Sign in with your new password.</p>}
        <form action={signInWithPassword} className="mt-6 space-y-4">
          <label className="block text-sm font-semibold text-slate-700">Account email
            <input name="email" type="email" autoComplete="username" required className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">Password
            <input name="password" type="password" autoComplete="current-password" required className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
          </label>
          <LoginSubmitButton />
        </form>
        <form action={requestPasswordReset} className="mt-5 space-y-3 border-t border-slate-100 pt-4">
          <label className="block text-sm font-semibold text-slate-700">Email for password reset
            <input name="email" type="email" autoComplete="email" required className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
          </label>
          <button className="text-sm font-semibold text-blue-700 hover:underline">Send Password Reset Email</button>
        </form>
        <p className="mt-5 text-xs leading-5 text-slate-500">For authorized clinic staff only. Public account registration is disabled.</p>
      </section>
    </main>
  );
}
