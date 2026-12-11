"use client";

import { useState, useTransition, type FormEvent } from "react";
import { issuePatientPortalLink } from "@/app/actions";

export default function PatientPortalIssuer({ patientId }: { patientId: number }) {
  const [issued, setIssued] = useState<{ token: string; pin: string; expiresAt: string; phone: string } | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setIssued(null); setCopied(false);
    const form = new FormData(); form.set("patient_id", String(patientId));
    startTransition(async () => {
      try {
        const result = await issuePatientPortalLink(form);
        setIssued(result);
      } catch (e) { setError(e instanceof Error ? e.message : "Portal link नहीं बन पाया।"); }
    });
  }
  const url = issued && typeof window !== "undefined" ? `${window.location.origin}/portal/${issued.token}` : "";
  async function copy(text: string) {
    await navigator.clipboard.writeText(text); setCopied(true);
  }
  const linkMessage = issued ? `Kartikey Physiotherapy Clinic - आपका Exercise Portal Link: ${url}\nइस लिंक की वैधता 7 दिन है। इसे किसी अन्य व्यक्ति से share न करें।` : "";
  const pinMessage = issued ? `आपका Patient Portal One-Time PIN: ${issued.pin}\nयह PIN 15 मिनट में expire होगा। इसे केवल अपने clinic portal में दर्ज करें।` : "";
  return <section className="mt-6 rounded-2xl border border-violet-200 bg-violet-50/40 p-5">
    <h2 className="font-bold">Secure Patient Portal Link</h2>
    <p className="mt-1 text-sm text-slate-600">मरीज को WhatsApp पर link और अलग से PIN भेजें। PIN केवल 15 मिनट valid है। Link 7 दिन और अधिकतम 20 views तक valid रहेगा।</p>
    <form onSubmit={submit} className="mt-3"><button disabled={pending} className="rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{pending ? "Creating…" : "Generate New Portal Link + PIN"}</button></form>
    {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
    {issued && <div className="mt-4 space-y-3 rounded-xl border bg-white p-4">
      <p className="text-xs font-semibold text-emerald-700">Link और PIN बन गए हैं। PIN एक बार ही दिखाया जाएगा।</p>
      <div><p className="text-xs text-slate-500">Portal Link</p><p className="break-all text-sm font-medium">{url}</p></div>
      <div><p className="text-xs text-slate-500">One-time PIN</p><p className="text-2xl font-bold tracking-[0.25em]">{issued.pin}</p></div>
      <p className="text-xs text-slate-500">PIN expiry: 15 मिनट · Link expiry: {new Date(issued.expiresAt).toLocaleString("en-IN")}</p>
      <button type="button" onClick={() => copy(linkMessage)} className="rounded-lg bg-slate-800 px-3 py-2 text-sm font-semibold text-white">Copy WhatsApp Message</button>
      {copied && <p role="status" className="text-xs text-emerald-700">Message copied. WhatsApp पर भेजने से पहले link और PIN अलग-अलग भेजें।</p>}
      {issued.phone && <a className="ml-2 inline-block text-sm font-semibold text-green-700 underline" href={`https://wa.me/${issued.phone.replace(/\D/g,"")}?text=${encodeURIComponent(linkMessage)}`} target="_blank" rel="noreferrer">Send Portal Link on WhatsApp</a>}
      <button type="button" onClick={() => copy(pinMessage)} className="ml-2 rounded-lg border px-3 py-2 text-sm font-semibold">Copy PIN Separately</button>
      {issued.phone && <a className="ml-2 inline-block text-sm font-semibold text-green-700 underline" href={`https://wa.me/${issued.phone.replace(/\\D/g,"")}?text=${encodeURIComponent(pinMessage)}`} target="_blank" rel="noreferrer">Send PIN Separately on WhatsApp</a>}
      <p className="text-xs text-amber-700">सुरक्षा: Portal link और PIN अलग-अलग संदेश में भेजें। WhatsApp/SMS auto-send provider अभी configured नहीं है।</p>
    </div>}
  </section>;
}
