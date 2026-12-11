import Link from "next/link";
import { updatePassword } from "./actions";
type Props={searchParams:Promise<{error?:string}>};
const errors:Record<string,string>={weak:"Use at least 10 characters for your password.",mismatch:"The passwords do not match.",reset_session:"The reset link has expired. Request a new link.",failed:"Password was not updated. Please try again."};
export default async function ResetPasswordPage({searchParams}:Props){
 const {error}=await searchParams;
 return <main className="flex min-h-screen items-center justify-center px-4 py-10"><section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
 <Link href="/login" className="text-sm font-medium text-blue-700">← Back to Login</Link>
 <h1 className="mt-6 text-2xl font-bold">Create New Password</h1>
 <p className="mt-2 text-sm text-slate-600">Choose a strong password with at least 10 characters.</p>
 {error&&<p role="alert" className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{errors[error]??"An error occurred."}</p>}
 <form action={updatePassword} className="mt-6 space-y-4">
 <label className="block text-sm">New Password<input name="password" type="password" minLength={10} required autoComplete="new-password" className="mt-1 w-full rounded-lg border p-3"/></label>
 <label className="block text-sm">Confirm Password<input name="confirm" type="password" minLength={10} required autoComplete="new-password" className="mt-1 w-full rounded-lg border p-3"/></label>
 <button className="w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white">Update Password</button>
 </form></section></main>;
}
