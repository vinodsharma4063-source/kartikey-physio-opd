import Link from "next/link";
import { clinic } from "@/lib/clinic";

export default function HomePage() {
  return <main className="min-h-screen px-5 py-10 sm:px-8 sm:py-16">
    <section className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="bg-gradient-to-br from-blue-800 via-blue-700 to-teal-700 px-7 py-10 text-white sm:px-12 sm:py-14">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl font-bold text-blue-800">K+</div>
        <p className="mt-7 text-sm font-semibold tracking-wide text-teal-100">CLINIC MANAGEMENT & REHABILITATION</p>
        <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight sm:text-4xl">{clinic.name}</h1>
        <p className="mt-3 text-lg text-blue-100">{clinic.hindiName}</p>
        <Link href="/login" className="mt-8 inline-flex items-center justify-center rounded-xl px-6 py-3 font-bold shadow-sm transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" style={{ backgroundColor: "#ffffff", color: "#1e40af", minHeight: "48px" }}>
          क्लिनिक लॉगिन खोलें
        </Link>
      </div>
      <div className="grid gap-8 px-7 py-8 sm:grid-cols-[1.2fr_0.8fr] sm:px-12">
        <div><h2 className="text-lg font-bold text-slate-900">क्लिनिक विवरण</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">{clinic.address}</p>
          <p className="mt-4 font-semibold text-slate-900">{clinic.physiotherapist}</p>
          <p className="mt-1 text-sm text-slate-600">{clinic.qualification}</p>
          <p className="mt-1 text-sm text-slate-600">{clinic.registrationAuthority} · Reg. No. {clinic.registrationNumber}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-5"><h2 className="font-bold text-slate-900">सुरक्षित क्लिनिक पोर्टल</h2><p className="mt-2 text-sm leading-6 text-slate-600">मरीजों का रिकॉर्ड, OPD सेशन, भुगतान, बिल और मासिक रिपोर्ट अधिकृत स्टाफ लॉगिन के बाद उपलब्ध हैं।</p><p className="mt-4 text-xs leading-5 text-slate-500">यह पोर्टल निजी क्लिनिक उपयोग के लिए है। कृपया अपना लॉगिन विवरण सुरक्षित रखें।</p></div>
      </div>
    </section>
  </main>;
}
