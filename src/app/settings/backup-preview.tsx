"use client";

import { useState } from "react";

type Preview = {
  valid: boolean; version: number; exportedAt: string | null; clinic: string;
  counts: Record<string, number>; duplicatePatientCodesInFile: string[];
  patientCodesAlreadyInClinic: string[]; importEnabled: boolean; message: string;
};

const labels: Record<string,string> = {
  patients:"मरीज", visits:"OPD सेशन", payments:"भुगतान", packages:"पैकेज",
  home_visits:"होम विजिट", appointments:"अपॉइंटमेंट", exercise_library:"व्यायाम", clinic_settings:"क्लिनिक सेटिंग्स"
};

export default function BackupPreview() {
  const [file,setFile] = useState<File|null>(null);
  const [preview,setPreview] = useState<Preview|null>(null);
  const [error,setError] = useState("");
  const [loading,setLoading] = useState(false);

  async function inspect() {
    if (!file) return;
    setLoading(true); setError(""); setPreview(null);
    try {
      if (file.size > 20 * 1024 * 1024) throw new Error("फ़ाइल 20 MB से बड़ी है।");
      const response = await fetch("/api/backup/preview", {
        method:"POST", headers:{"Content-Type":"application/json"}, body:await file.text()
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "बैकअप जाँच नहीं हो सकी।");
      setPreview(result as Preview);
    } catch (e) { setError(e instanceof Error ? e.message : "बैकअप जाँच नहीं हो सकी।"); }
    finally { setLoading(false); }
  }

  return <div className="mt-5 border-t pt-5">
    <h3 className="font-semibold">पुराना JSON बैकअप जाँचें</h3>
    <p className="mt-2 text-sm leading-6 text-slate-600">पहले अपनी backup JSON फ़ाइल चुनें। सिस्टम फ़ाइल का format, रिकॉर्ड की संख्या और मौजूदा Patient Code से duplicate जाँचेगा। यह चरण केवल preview करता है—कोई डेटा database में नहीं लिखता।</p>
    <input type="file" accept=".json,application/json" onChange={e=>{setFile(e.target.files?.[0]??null);setPreview(null);setError("");}} className="mt-3 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2"/>
    <button type="button" disabled={!file||loading} onClick={inspect} className="mt-3 rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{loading?"जाँच हो रही है…":"बैकअप जाँचें और Preview देखें"}</button>
    {error&&<p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
    {preview&&<div className="mt-4 rounded-xl border border-slate-200 p-4">
      <p className="font-semibold text-emerald-700">फ़ाइल का प्रारूप सही है · Version {preview.version}</p>
      <p className="mt-1 text-sm text-slate-600">Clinic: {preview.clinic}</p>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{Object.entries(preview.counts).map(([key,count])=><div key={key} className="rounded-lg bg-slate-50 p-3"><p className="text-xs text-slate-500">{labels[key]??key}</p><p className="text-xl font-bold tabular-nums">{count}</p></div>)}</div>
      <div className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
        <p>फ़ाइल में duplicate Patient Code: <b>{preview.duplicatePatientCodesInFile.length}</b></p>
        <p className="mt-1">आपके क्लिनिक में पहले से मौजूद Patient Code: <b>{preview.patientCodesAlreadyInClinic.length}</b></p>
        {preview.duplicatePatientCodesInFile.length>0&&<p className="mt-2 break-words">फ़ाइल के duplicate: {preview.duplicatePatientCodesInFile.join(", ")}</p>}
        {preview.patientCodesAlreadyInClinic.length>0&&<p className="mt-2 break-words">पहले से मौजूद: {preview.patientCodesAlreadyInClinic.join(", ")}</p>}
      </div>
      <p className="mt-3 text-sm font-medium text-slate-700">{preview.message}</p>
      <p className="mt-1 text-xs text-slate-500">अभी Import बटन उपलब्ध नहीं है। रिश्तों (patient/session/payment) की सुरक्षित mapping और atomic import तैयार होने के बाद ही import चालू होगा।</p>
    </div>}
  </div>;
}
