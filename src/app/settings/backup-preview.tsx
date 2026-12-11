"use client";

import { useState } from "react";

type Preview = {
  valid: boolean; version: number; exportedAt: string | null; clinic: string;
  counts: Record<string, number>; duplicatePatientCodesInFile: string[];
  patientCodesAlreadyInClinic: string[]; importEnabled: boolean; message: string;
};

const labels: Record<string,string> = {
  patients:"Patients", visits:"OPD Sessions", payments:"Payments", packages:"Packages",
  home_visits:"Home Visits", appointments:"Appointments", exercise_library:"Exercises", clinic_settings:"Clinic Settings"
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
      if (file.size > 20 * 1024 * 1024) throw new Error("File is larger than 20 MB.");
      const response = await fetch("/api/backup/preview", {
        method:"POST", headers:{"Content-Type":"application/json"}, body:await file.text()
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not validate the backup.");
      setPreview(result as Preview);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not validate the backup."); }
    finally { setLoading(false); }
  }

  return <div className="mt-5 border-t pt-5">
    <h3 className="font-semibold">Validate Existing JSON Backup</h3>
    <p className="mt-2 text-sm leading-6 text-slate-600">Select your backup JSON file. The system checks the file format, record counts and duplicate patient codes. This step only previews the file; it does not write any data to the database.</p>
    <input type="file" accept=".json,application/json" onChange={e=>{setFile(e.target.files?.[0]??null);setPreview(null);setError("");}} className="mt-3 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2"/>
    <button type="button" disabled={!file||loading} onClick={inspect} className="mt-3 rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{loading?"Checking…":"Validate Backup & Preview"}</button>
    {error&&<p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
    {preview&&<div className="mt-4 rounded-xl border border-slate-200 p-4">
      <p className="font-semibold text-emerald-700">File format is valid · Version {preview.version}</p>
      <p className="mt-1 text-sm text-slate-600">Clinic: {preview.clinic}</p>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{Object.entries(preview.counts).map(([key,count])=><div key={key} className="rounded-lg bg-slate-50 p-3"><p className="text-xs text-slate-500">{labels[key]??key}</p><p className="text-xl font-bold tabular-nums">{count}</p></div>)}</div>
      <div className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
        <p>Duplicate Patient Codes in File: <b>{preview.duplicatePatientCodesInFile.length}</b></p>
        <p className="mt-1">Patient Codes Already in Clinic: <b>{preview.patientCodesAlreadyInClinic.length}</b></p>
        {preview.duplicatePatientCodesInFile.length>0&&<p className="mt-2 break-words">Duplicates in File: {preview.duplicatePatientCodesInFile.join(", ")}</p>}
        {preview.patientCodesAlreadyInClinic.length>0&&<p className="mt-2 break-words">Already Existing: {preview.patientCodesAlreadyInClinic.join(", ")}</p>}
      </div>
      <p className="mt-3 text-sm font-medium text-slate-700">{preview.message}</p>
      <p className="mt-1 text-xs text-slate-500">Import is not available yet. It will be enabled only after safe relationship mapping (patient/session/payment) and atomic import are implemented.</p>
    </div>}
  </div>;
}
