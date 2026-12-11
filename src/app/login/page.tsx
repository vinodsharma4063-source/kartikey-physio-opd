import Link from "next/link";
import { signInWithPassword, requestPasswordReset } from "./actions";
import { clinic } from "@/lib/clinic";
type Props = { searchParams: Promise<{ error?: string; message?: string }> };
const messages: Record<string, string> = {
  missing_fields: "Email और Password भरें।",
  missing_email: "Password रीसेट के लिए Email भरें।",
  invalid_credentials: "Incorrect login details. Please try again.",
  auth_callback: "Login could not be completed. Please try again.",
  reset_failed: "रीसेट Email नहीं भेजा जा सका। Supabase Auth Email सेटिंग जाँचें।"
};
export default async function LoginPage({ searchParams }: Props) {
  const { error, message } = await searchParams;
  return <main className="flex min-h-screen items-center justify-center px-4 py-10">
    <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
      <Link href="/" className="text-sm font-medium text-blue-700">← Clinic Home</Link>
      <div className="mt-6 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-700 text-xl font-extrabold text-white shadow">K+</div>
      <h1 className="mt-5 text-2xl font-bold text-slate-900">Clinic स्टाफ लॉगिन</h1>
      <p className="mt-2 text-sm text-slate-600">{clinic.name}</p>
      {error && <p role="alert" className="mt-5 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{messages[error] ?? "There was a problem signing in."}</p>}
      {message === "reset_sent" && <p role="status" className="mt-5 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">यदि यह Email अकाउंट से जुड़ा है, तो Password रीसेट लिंक भेज दिया गया है। Inbox और Spam जाँचें।</p>}
      {message === "password_updated" && <p role="status" className="mt-5 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">Password अपडेट हो गया। अब नए Password से लॉगिन करें।</p>}
      <form action={signInWithPassword} className="mt-6 space-y-4">
        <label className="block text-sm font-medium text-slate-700">Email
          <input name="email" type="email" autoComplete="username" required defaultValue="vinodsharma4063@gmail.com" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
        </label>
        <label className="block text-sm font-medium text-slate-700">Password
          <input name="password" type="password" autoComplete="current-password" required className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
        </label>
        <button className="w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white hover:bg-blue-800">Secure Clinic Login</button>
      </form>
      <form action={requestPasswordReset} className="mt-4">
        <input type="hidden" name="email" value="vinodsharma4063@gmail.com"/>
        <button className="text-sm font-semibold text-blue-700 hover:underline">Password भूल गए? रीसेट Email भेजें</button>
      </form>
      <p className="mt-5 text-xs leading-5 text-slate-500">केवल अधिकृत Clinic स्टाफ के लिए। नया अकाउंट बनाने की अनुमति सार्वजनिक रूप से उपलब्ध नहीं है।</p>
    </section>
  </main>;
}
