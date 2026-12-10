import Link from "next/link";
import { signInWithPassword } from "./actions";
import { clinic } from "@/lib/clinic";
type Props = { searchParams: Promise<{ error?: string }> };
const messages: Record<string, string> = {
  missing_fields: "ईमेल और पासवर्ड भरें।",
  invalid_credentials: "लॉगिन विवरण सही नहीं हैं। दोबारा जाँचें।",
  auth_callback: "लॉगिन पूरा नहीं हुआ। कृपया फिर प्रयास करें।"
};
export default async function LoginPage({ searchParams }: Props) {
  const { error } = await searchParams;
  return <main className="flex min-h-screen items-center justify-center px-4 py-10">
    <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
      <Link href="/" className="text-sm font-medium text-blue-700">← क्लिनिक होम</Link>
      <div className="mt-6 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-700 text-xl font-bold text-white">K+</div>
      <h1 className="mt-5 text-2xl font-bold text-slate-900">क्लिनिक स्टाफ लॉगिन</h1>
      <p className="mt-2 text-sm text-slate-600">{clinic.name}</p>
      {error && <p role="alert" className="mt-5 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{messages[error] ?? "लॉगिन में समस्या आई।"}</p>}
      <form action={signInWithPassword} className="mt-6 space-y-4">
        <label className="block text-sm font-medium text-slate-700">ईमेल
          <input name="email" type="email" autoComplete="username" required className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
        </label>
        <label className="block text-sm font-medium text-slate-700">पासवर्ड
          <input name="password" type="password" autoComplete="current-password" required className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
        </label>
        <button className="w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white hover:bg-blue-800">सुरक्षित लॉगिन</button>
      </form>
      <p className="mt-5 text-xs leading-5 text-slate-500">केवल अधिकृत क्लिनिक स्टाफ के लिए। नया अकाउंट बनाने की अनुमति सार्वजनिक रूप से उपलब्ध नहीं है।</p>
    </section>
  </main>;
}
