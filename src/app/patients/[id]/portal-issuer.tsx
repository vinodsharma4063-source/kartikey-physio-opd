"use client";

import { useState, useTransition, type FormEvent } from "react";
import { issuePatientPortalLink } from "@/app/actions";

function whatsappNumber(value: string) {
  let digits = value.replace(/\\D/g, "");
  if (digits.length === 10) digits = `91${digits}`;
  else if (digits.length === 11 && digits.startsWith("0")) digits = `91${digits.slice(1)}`;
  return /^\\d{8,15}$/.test(digits) ? digits : "";
}

export default function PatientPortalIssuer({ patientId }: { patientId: number }) {
  const [issued, setIssued] = useState<{ token: string; pin: string; expiresAt: string; phone: string } | null>(null);
  const [error, setError] = useState("");
  const [copyStatus, setCopyStatus] = useState<"link" | "pin" | "">("");
  const [pending, startTransition] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIssued(null);
    setCopyStatus("");
    const form = new FormData();
    form.set("patient_id", String(patientId));
    startTransition(async () => {
      try {
        const result = await issuePatientPortalLink(form);
        setIssued(result);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Portal link नहीं बन पाया।");
      }
    });
  }

  const url = issued && typeof window !== "undefined" ? `${window.location.origin}/portal/${issued.token}` : "";
  const linkMessage = issued ? `Kartikey Physiotherapy & Rehabilitation Clinic

आपका Exercise Portal Link:
${url}

यह लिंक 7 दिन तक valid है। इसे किसी अन्य व्यक्ति से share न करें। PIN आपको अलग संदेश में भेजा जाएगा।` : "";
  const pinMessage = issued ? `आपका Patient Exercise Portal PIN: ${issued.pin}

यह PIN केवल 15 मिनट तक valid है। इसे केवल अपने clinic portal में दर्ज करें।` : "";
  const phone = issued ? whatsappNumber(issued.phone) : "";

  async function copy(text: string, kind: "link" | "pin") {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus(kind);
      setError("");
    } catch {
      setError("Clipboard access नहीं मिला। Message को select करके manually copy करें।");
    }
  }

  return <section className="mt-6 rounded-2xl border border-violet-200 bg-violet-50/40 p-5">
    <h2 className="font-bold">Secure Patient Portal Link</h2>
    <p className="mt-1 text-sm text-slate-600">मरीज को WhatsApp पर पहले Portal Link और फिर अलग संदेश में PIN भेजें। PIN 15 मिनट, Link 7 दिन और अधिकतम 20 views तक valid रहेगा।</p>
    <form onSubmit={submit} className="mt-3">
      <button disabled={pending} className="rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{pending ? "Creating…" : "Generate New Portal Link + PIN"}</button>
    </form>
    {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
    {issued && <div className="mt-4 space-y-3 rounded-xl border bg-white p-4">
      <p className="text-xs font-semibold text-emerald-700">Link और PIN बन गए हैं। इन्हें अलग-अलग WhatsApp संदेशों में भेजें।</p>
      <div>
        <p className="text-xs text-slate-500">Portal Link</p>
        <p className="break-all text-sm font-medium">{url}</p>
      </div>
      <div>
        <p className="text-xs text-slate-500">One-time PIN</p>
        <p className="text-2xl font-bold tracking-[0.25em]">{issued.pin}</p>
      </div>
      <p className="text-xs text-slate-500">PIN expiry: 15 मिनट · Link expiry: {new Date(issued.expiresAt).toLocaleString("en-IN")}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => copy(linkMessage, "link")} className="rounded-lg bg-slate-800 px-3 py-2 text-sm font-semibold text-white">Copy Link Message</button>
        {phone && <a className="rounded-lg bg-green-700 px-3 py-2 text-sm font-semibold text-white" href={`https://wa.me/${phone}?text=${encodeURIComponent(linkMessage)}`} target="_blank" rel="noreferrer">WhatsApp: Send Link</a>}
      </div>
      {copyStatus === "link" && <p role="status" className="text-xs text-emerald-700">Link message copied.</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => copy(pinMessage, "pin")} className="rounded-lg border px-3 py-2 text-sm font-semibold">Copy PIN Message</button>
        {phone && <a className="rounded-lg border border-green-700 px-3 py-2 text-sm font-semibold text-green-700" href={`https://wa.me/${phone}?text=${encodeURIComponent(pinMessage)}`} target="_blank" rel="noreferrer">WhatsApp: Send PIN</a>}
      </div>
      {copyStatus === "pin" && <p role="status" className="text-xs text-emerald-700">PIN message copied.</p>}
      {!phone && <p className="text-xs text-amber-700">मरीज का मोबाइल नंबर WhatsApp के लिए सही format में नहीं है। Patient Details में country code सहित नंबर ठीक करें।</p>}
      <p className="text-xs text-amber-700">ध्यान दें: WhatsApp में message खुलने के बाद आपको खुद Send दबाना होगा। सामान्य WhatsApp से background में auto-send नहीं होता। Link और PIN कभी एक ही message में न भेजें।</p>
    </div>}
  </section>;
}
