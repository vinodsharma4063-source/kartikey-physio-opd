"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Preview = {
  valid: boolean; version: number; exportedAt: string | null; clinic: string;
  counts: Record<string, number>; duplicatePatientCodesInFile: string[];
  patientCodesAlreadyInClinic: string[]; existingRecordCounts: Record<string, number>;
  targetIsEmpty: boolean; importEnabled: boolean; message: string;
};

const labels: Record<string,string> = {
  patients:"Patients", visits:"OPD Sessions", payments:"Payments", packages:"Packages",
  home_visits:"Home Visits", appointments:"Appointments", exercise_library:"Exercises", clinic_settings:"Clinic Settings", payment_allocations:"Payment Allocations", patient_exercise_assignments:"Patient Exercise Plans"
};

export default function BackupPreview() {
  const router = useRouter();
  const [file,setFile] = useState<File|null>(null);
  const [preview,setPreview] = useState<Preview|null>(null);
  const [error,setError] = useState("");
  const [loading,setLoading] = useState(false);
  const [importing,setImporting] = useState(false);
  const [confirmed,setConfirmed] = useState(false);
  const [success,setSuccess] = useState("");

  async function inspect() {
    if (!file) return;
    setLoading(true); setError(""); setSuccess(""); setPreview(null); setConfirmed(false);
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

  async function importBackup() {
    if (!file || !preview?.importEnabled || !confirmed || importing) return;
    setImporting(true); setError(""); setSuccess("");
    try {
      const response = await fetch("/api/backup/import", {
        method:"POST", headers:{"Content-Type":"application/json"}, body:await file.text()
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Backup import failed.");
      setSuccess(result.message ?? "Backup imported successfully.");
      setConfirmed(false);
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Backup import failed."); }
    finally { setImporting(false); }
  }

  return <div className="mt-5 border-t pt-5">
    <h3 className="font-semibold">Validate & Import Existing JSON Backup</h3>
    <p className="mt-2 text-sm leading-6 text-slate-600">Select a Kartikey Clinic JSON backup. The app validates its format, records and relationships before import. Import is allowed only when all clinic data tables in this app are empty; existing records are never overwritten.</p>
    <input type="file" accept=".json,application/json" onChange={e=>{setFile(e.target.files?.[0]??null);setPreview(null);setError("");setSuccess("");setConfirmed(false);}} className="mt-3 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2"/>
    <button type="button" disabled={!file||loading||importing} onClick={inspect} className="mt-3 rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{loading?"Checking…":"Validate Backup & Preview"}</button>
    {error&&<p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
    {success&&<p role="status" className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{success}</p>}
    {preview&&<div className="mt-4 rounded-xl border border-slate-200 p-4">
      <p className="font-semibold text-emerald-700">File format is valid · Version {preview.version}</p>
      <p className="mt-1 text-sm text-slate-600">Clinic: {preview.clinic}</p>
      <h4 className="mt-3 text-sm font-semibold">Records in selected backup</h4>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">{Object.entries(preview.counts).map(([key,count])=><div key={key} className="rounded-lg bg-slate-50 p-3"><p className="text-xs text-slate-500">{labels[key]??key}</p><p className="text-xl font-bold tabular-nums">{count}</p></div>)}</div>
      <div className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
        <p>Duplicate Patient Codes in File: <b>{preview.duplicatePatientCodesInFile.length}</b></p>
        <p className="mt-1">Patient Codes Already in Clinic: <b>{preview.patientCodesAlreadyInClinic.length}</b></p>
        {preview.duplicatePatientCodesInFile.length>0&&<p className="mt-2 break-words">Duplicates in File: {preview.duplicatePatientCodesInFile.join(", ")}</p>}
        {preview.patientCodesAlreadyInClinic.length>0&&<p className="mt-2 break-words">Already Existing: {preview.patientCodesAlreadyInClinic.join(", ")}</p>}
      </div>
      <div className="mt-3 rounded-lg border border-slate-200 p-3 text-sm">
        <p className={preview.targetIsEmpty?"font-semibold text-emerald-700":"font-semibold text-rose-700"}>{preview.targetIsEmpty?"Clinic database is empty and eligible for import.":"Import blocked: this clinic database already contains records."}</p>
        <div className="mt-2 grid grid-cols-2 gap-2">{Object.entries(preview.existingRecordCounts).map(([key,count])=><p key={key} className="text-slate-600">{labels[key]??key}: <b>{count}</b></p>)}</div>
      </div>
      <p className="mt-3 text-sm font-medium text-slate-700">{preview.message}</p>
      {preview.importEnabled&&<div className="mt-4 space-y-3 rounded-lg border border-amber-300 bg-amber-50 p-3">
        <label className="flex items-start gap-2 text-sm text-amber-950"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)} className="mt-1"/><span>I confirm that this is the correct backup and I want to import all its clinic records into this empty database. I understand the import cannot be undone.</span></label>
        <button type="button" disabled={!confirmed||importing} onClick={importBackup} className="w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">{importing?"Importing backup…":"Confirm & Import Backup"}</button>
      </div>}
      <p className="mt-3 text-xs text-slate-500">Import runs as one database transaction. If any linked patient, session, payment or other record fails validation, the entire import is rolled back. Login accounts and actual image/video files are not included in this JSON backup; imported ownership fields are assigned to the current clinic owner. Payment allocations and patient exercise assignments are included when present. Exercise media must be backed up separately from Supabase Storage.</p>
    </div>}
  </div>;
}
