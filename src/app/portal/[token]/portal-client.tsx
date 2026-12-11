"use client";

import { useMemo, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

type PortalData = { ok?: boolean; message?: string; patient?: { id:number; name:string; patient_code:string|null }; exercises?: Array<{ id:number; title_hi:string; diagnosis:string; rehab_phase:string; instructions_hi:string; purpose_hi:string|null; starting_position_hi:string|null; repetitions:string|null; duration:string|null; precautions_hi:string|null; patient_notes_hi:string|null; media_url:string|null }> };
function deviceId() {
  const key = "kprc_patient_portal_device";
  let id = localStorage.getItem(key);
  if (!id) { id = crypto.randomUUID(); localStorage.setItem(key,id); }
  return id;
}
export default function PatientPortalClient({ token }: { token:string }) {
  const supabase = useMemo(()=>createClient(),[]);
  const [pin,setPin] = useState("");
  const [data,setData] = useState<PortalData|null>(null);
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  async function verify(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const deviceHash = await (async () => {
        const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(deviceId()));
        return Array.from(new Uint8Array(digest)).map((b)=>b.toString(16).padStart(2,"0")).join("");
      })();
      const { data: result, error: rpcError } = await supabase.functions.invoke("patient-portal-access", {
        body: { token, pin, deviceHash, userAgent: navigator.userAgent.slice(0,300) }
      });
      if (rpcError) throw new Error("Portal verification सेवा उपलब्ध नहीं है।");
      const payload = result as PortalData;
      if (!payload?.ok) throw new Error(payload?.message || "Access denied.");
      setData(payload); setPin("");
    } catch(e) { setError(e instanceof Error ? e.message : "Verification असफल रही।"); }
    finally { setBusy(false); }
  }
  return <main className="min-h-screen bg-slate-50 p-4 sm:p-8" onContextMenu={(e)=>e.preventDefault()}>
    <div className="mx-auto max-w-3xl">
      <header className="rounded-2xl bg-white p-5 shadow-sm"><p className="text-xs font-bold uppercase tracking-wide text-teal-700">Kartikey Physiotherapy & Rehabilitation Clinic</p><h1 className="mt-2 text-2xl font-bold">मरीज व्यायाम पोर्टल</h1><p className="mt-1 text-sm text-slate-600">आपके लिए निर्धारित व्यायाम और हिंदी निर्देश।</p></header>
      {!data ? <form onSubmit={verify} className="mt-5 rounded-2xl bg-white p-5 shadow-sm">
        <label className="block text-sm font-semibold">6 अंकों का OTP / PIN<input value={pin} onChange={(e)=>setPin(e.target.value.replace(/\D/g,"").slice(0,6))} inputMode="numeric" autoComplete="one-time-code" maxLength={6} required className="mt-2 w-full rounded-lg border p-3 text-xl tracking-[0.4em]" placeholder="••••••"/></label>
        <p className="mt-2 text-xs text-slate-500">PIN क्लिनिक द्वारा भेजा गया होगा। पहली सफल verification पर यह डिवाइस link से bind हो जाएगा।</p>
        {error&&<p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
        <button disabled={busy||pin.length!==6} className="mt-4 rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white disabled:opacity-50">{busy?"जांच हो रही है…":"Verify और व्यायाम देखें"}</button>
      </form> : <section className="mt-5">
        <div className="rounded-xl border border-teal-200 bg-teal-50 p-4"><p className="text-xs text-teal-800">Patient access verified</p><h2 className="text-xl font-bold">{data.patient?.name}</h2><p className="text-xs text-slate-600">{data.patient?.patient_code??""}</p></div>
        <div className="mt-4 space-y-4">{(data.exercises??[]).map((e)=> <article key={e.id} className="relative overflow-hidden rounded-2xl border bg-white p-5 shadow-sm">
          <div aria-hidden="true" className="pointer-events-none absolute right-2 top-1/2 -rotate-12 select-none text-[10px] font-bold text-slate-200">{data.patient?.patient_code} · KARTIKEY PHYSIO</div>
          <p className="text-xs font-semibold text-teal-700">{e.diagnosis} · {e.rehab_phase}</p><h3 className="mt-1 text-lg font-bold">{e.title_hi}</h3>
          {e.purpose_hi&&<p className="mt-3 text-sm"><b>उद्देश्य:</b> {e.purpose_hi}</p>}
          {e.starting_position_hi&&<p className="mt-2 text-sm"><b>शुरुआती स्थिति:</b> {e.starting_position_hi}</p>}
          <p className="mt-2 whitespace-pre-wrap text-sm leading-7">{e.instructions_hi}</p>
          {(e.repetitions||e.duration)&&<p className="mt-3 text-sm font-semibold">दोहराव / अवधि: {e.repetitions??"—"} · {e.duration??"—"}</p>}
          {e.patient_notes_hi&&<p className="mt-3 rounded-lg bg-teal-50 p-3 text-sm"><b>आपके लिए विशेष निर्देश:</b> {e.patient_notes_hi}</p>}
          {e.precautions_hi&&<p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm"><b>सावधानी:</b> {e.precautions_hi}</p>}
          {e.media_url&&<div className="relative z-10 mt-4 overflow-hidden rounded-xl bg-slate-900" onContextMenu={(event)=>event.preventDefault()}>
            { /\\.(mp4|webm)(?:\\?|$)/i.test(e.media_url) ? <video src={e.media_url} controls playsInline controlsList="nodownload noplaybackrate" disablePictureInPicture className="w-full" /> : <img src={e.media_url} alt={e.title_hi} className="max-h-96 w-full object-contain" draggable={false}/>}
            <span className="pointer-events-none absolute bottom-3 right-3 rounded bg-black/40 px-2 py-1 text-[10px] font-bold text-white/80">{data.patient?.patient_code} · KARTIKEY PHYSIO</span>
            <p className="bg-slate-800 px-3 py-2 text-[10px] text-white/70">सुरक्षित मीडिया लिंक सीमित समय के लिए उपलब्ध है। स्क्रीन रिकॉर्डिंग या कॉपी को पूरी तरह रोकना संभव नहीं है।</p>
          </div>}
          <p className="mt-4 border-t pt-2 text-[11px] text-slate-400">यह exercise plan आपके लिए है। दर्द बढ़ने पर व्यायाम रोककर क्लिनिक से संपर्क करें।</p>
        </article>)}
        {!data.exercises?.length&&<p className="rounded-xl bg-white p-5 text-sm text-slate-600">अभी आपके लिए कोई व्यायाम assign नहीं किया गया है।</p>}</div>
      </section>}
      <footer className="mt-8 text-center text-xs text-slate-500">Dr. Vinod Sharma (Physiotherapist, BPT) · Lalkuan, Uttarakhand</footer>
    </div>
  </main>;
}
