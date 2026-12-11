"use client";

import { useMemo, useState } from "react";
import { addVisit } from "@/app/actions";
import { treatmentSuggestions } from "@/lib/treatments";

type Patient = { id:number; patient_code:string|null; full_name:string };
type Package = { id:number; patient_id:number; package_name:string; total_sessions:number; completed_sessions:number|null; patients:{full_name?:string;patient_code?:string|null}|null };

export default function OpdSessionForm({patients,packages}:{patients:Patient[];packages:Package[]}){
 const [patientId,setPatientId]=useState("");
 const patientPackages=useMemo(()=>packages.filter(p=>p.patient_id===Number(patientId)),[packages,patientId]);
 return <form action={addVisit} className="mt-4 space-y-3">
  <label className="block text-sm">Patient *<select name="patient_id" required value={patientId} onChange={e=>setPatientId(e.target.value)} className="mt-1 w-full rounded-lg border p-2"><option value="">Patient Select</option>{patients.map(p=><option key={p.id} value={p.id}>{p.patient_code} — {p.full_name}</option>)}</select></label>
  <label className="block text-sm">Date *<input name="visit_date" type="date" required defaultValue={new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata"}).format(new Date())} className="mt-1 w-full rounded-lg border p-2"/></label>
  <label className="block text-sm">Package (Optional)<select name="package_id" disabled={!patientId} className="mt-1 w-full rounded-lg border p-2"><option value="">Regular Session</option>{patientPackages.map(p=><option key={p.id} value={p.id}>{p.package_name} ({p.completed_sessions??0}/{p.total_sessions})</option>)}</select></label>
  <label className="block text-sm">Attendance<select name="attendance_status" className="mt-1 w-full rounded-lg border p-2"><option>Present</option><option>Absent</option><option>Holiday</option></select></label>
  <label className="block text-sm">Treatment<input name="treatment" list="treatment-options" placeholder="Type or select: IFT, TENS..." className="mt-1 w-full rounded-lg border p-2"/><datalist id="treatment-options">{treatmentSuggestions.map(t=><option key={t} value={t}/>)}</datalist><span className="mt-1 block text-xs text-slate-500">Select a common treatment or enter multiple treatments separated by commas.</span></label>
  <label className="block text-sm">Session Fee (₹)<input name="fee" type="number" min="0" step="0.01" defaultValue="500" className="mt-1 w-full rounded-lg border p-2"/></label>
  <label className="block text-sm">Notes<textarea name="notes" rows={2} className="mt-1 w-full rounded-lg border p-2"/></label>
  <button className="w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white">Save Session</button>
 </form>;
}
