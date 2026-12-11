"use client";

import { useMemo, useState } from "react";
import { addPayment } from "@/app/actions";

type Patient={id:number;patient_code:string|null;full_name:string};
type Visit={id:number;patient_id:number;visit_date:string|null;session_number:number|null;attendance_status:string};
type Package={id:number;patient_id:number;package_name:string};
type HomeVisit={id:number;patient_id:number;visit_date:string;status:string};

export default function PaymentEntryForm({patients,visits,packages,homeVisits}:{patients:Patient[];visits:Visit[];packages:Package[];homeVisits:HomeVisit[]}){
 const [patientId,setPatientId]=useState("");
 const [category,setCategory]=useState("clinic");
 const [visitId,setVisitId]=useState("");
 const [packageId,setPackageId]=useState("");
 const [homeVisitId,setHomeVisitId]=useState("");
 const selected=Number(patientId);
 const patientVisits=useMemo(()=>visits.filter(v=>v.patient_id===selected),[visits,selected]);
 const patientPackages=useMemo(()=>packages.filter(p=>p.patient_id===selected),[packages,selected]);
 const patientHomeVisits=useMemo(()=>homeVisits.filter(v=>v.patient_id===selected),[homeVisits,selected]);
 return <form action={addPayment} className="mt-4 space-y-3">
  <label className="block text-sm">Patient *<select name="patient_id" required value={patientId} onChange={e=>setPatientId(e.target.value)} className="mt-1 w-full rounded-lg border p-2"><option value="">Patient Select</option>{patients.map(p=><option key={p.id} value={p.id}>{p.patient_code} — {p.full_name}</option>)}</select></label>
  <label className="block text-sm">Amount (₹) *<input name="amount" type="number" min="0.01" step="0.01" required className="mt-1 w-full rounded-lg border p-2"/></label>
  <label className="block text-sm">Payment Date *<input name="payment_date" type="date" required defaultValue={new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata"}).format(new Date())} className="mt-1 w-full rounded-lg border p-2"/></label>
  <label className="block text-sm">Payment Method<select name="payment_method" className="mt-1 w-full rounded-lg border p-2"><option>Cash</option><option>UPI</option><option>Card</option><option>Bank Transfer</option></select></label>
  <label className="block text-sm">Category<select name="payment_category" value={category} onChange={e=>{setCategory(e.target.value);setVisitId("");setPackageId("");setHomeVisitId("");}} className="mt-1 w-full rounded-lg border p-2"><option value="clinic">Clinic</option><option value="home_visit">Home Visits</option></select></label>
  {category==="home_visit"?<label className="block text-sm">Home Visit *<select name="home_visit_id" required value={homeVisitId} onChange={e=>setHomeVisitId(e.target.value)} className="mt-1 w-full rounded-lg border p-2"><option value="">Select Home Visit</option>{patientHomeVisits.map(v=><option key={v.id} value={v.id}>{v.visit_date} · {v.status}</option>)}</select></label>:<>
   <label className="block text-sm">OPD Session (optional)<select name="visit_id" value={visitId} onChange={e=>{setVisitId(e.target.value);if(e.target.value)setPackageId("");}} className="mt-1 w-full rounded-lg border p-2"><option value="">Not linked to a specific session</option>{patientVisits.map(v=><option key={v.id} value={v.id}>{v.visit_date} · Session {v.session_number??"—"} · {v.attendance_status}</option>)}</select></label>
   <label className="block text-sm">Package (optional)<select name="package_id" value={packageId} onChange={e=>{setPackageId(e.target.value);if(e.target.value)setVisitId("");}} className="mt-1 w-full rounded-lg border p-2"><option value="">Not linked to a package</option>{patientPackages.map(p=><option key={p.id} value={p.id}>{p.package_name}</option>)}</select></label>
  </>}
  <label className="block text-sm">Notes<textarea name="notes" rows={2} className="mt-1 w-full rounded-lg border p-2"/></label>
  <button className="w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white">Save Payment</button>
 </form>;
}
