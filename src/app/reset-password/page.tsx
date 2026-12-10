import Link from "next/link";
import { updatePassword } from "./actions";
type Props={searchParams:Promise<{error?:string}>};
const errors:Record<string,string>={weak:"पासवर्ड कम से कम 10 अक्षर का रखें।",mismatch:"दोनों पासवर्ड एक जैसे नहीं हैं।",reset_session:"रीसेट लिंक की अवधि समाप्त हो गई है। नया लिंक मँगाएँ।",failed:"पासवर्ड अपडेट नहीं हुआ। फिर प्रयास करें।"};
export default async function ResetPasswordPage({searchParams}:Props){
 const {error}=await searchParams;
 return <main className="flex min-h-screen items-center justify-center px-4 py-10"><section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
 <Link href="/login" className="text-sm font-medium text-blue-700">← लॉगिन पर वापस</Link>
 <h1 className="mt-6 text-2xl font-bold">नया पासवर्ड बनाएँ</h1>
 <p className="mt-2 text-sm text-slate-600">कम से कम 10 अक्षरों का मजबूत पासवर्ड रखें।</p>
 {error&&<p role="alert" className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{errors[error]??"त्रुटि हुई।"}</p>}
 <form action={updatePassword} className="mt-6 space-y-4">
 <label className="block text-sm">नया पासवर्ड<input name="password" type="password" minLength={10} required autoComplete="new-password" className="mt-1 w-full rounded-lg border p-3"/></label>
 <label className="block text-sm">पासवर्ड दोबारा लिखें<input name="confirm" type="password" minLength={10} required autoComplete="new-password" className="mt-1 w-full rounded-lg border p-3"/></label>
 <button className="w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white">पासवर्ड अपडेट करें</button>
 </form></section></main>;
}
