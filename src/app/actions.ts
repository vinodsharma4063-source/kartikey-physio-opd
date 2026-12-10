"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const money = (value: string) => {
  const amount = Number(value || 0);
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
};
const todayIndia = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

export async function addPatient(form: FormData) {
  const { supabase } = await requireUser();
  const full_name = text(form, "full_name");
  const ageText = text(form, "age");
  const age = ageText ? Number(ageText) : null;
  if (full_name.length < 2 || (age !== null && (!Number.isInteger(age) || age < 0 || age > 120))) throw new Error("मरीज का नाम या उम्र सही भरें।");
  const { error } = await supabase.from("patients").insert({
    full_name, phone: text(form, "phone") || null, age,
    gender: text(form, "gender") || null, address: text(form, "address") || null,
    diagnosis: text(form, "diagnosis") || null, medical_history: text(form, "medical_history") || null
  });
  if (error) throw new Error("मरीज सेव नहीं हुआ: " + error.message);
  revalidatePath("/patients"); revalidatePath("/dashboard");
}

export async function addVisit(form: FormData) {
  const { supabase } = await requireUser();
  const patient_id = Number(text(form, "patient_id"));
  const visit_date = text(form, "visit_date");
  const attendance_status = text(form, "attendance_status");
  const fee = money(text(form, "fee"));
  if (!Number.isSafeInteger(patient_id) || patient_id <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(visit_date)) throw new Error("मरीज और तारीख सही चुनें।");
  if (!["Present", "Absent", "Holiday"].includes(attendance_status) || fee === null) throw new Error("उपस्थिति या फीस सही नहीं है।");
  const { error } = await supabase.from("visits").insert({
    patient_id, visit_date, attendance_status, treatment: text(form, "treatment") || null,
    fee: attendance_status === "Present" ? fee : 0, notes: text(form, "notes") || null
  });
  if (error) throw new Error("सेशन सेव नहीं हुआ: " + error.message);
  revalidatePath("/opd"); revalidatePath("/patients"); revalidatePath("/reports"); revalidatePath("/billing");
}

export async function addPayment(form: FormData) {
  const { supabase } = await requireUser();
  const patient_id = Number(text(form, "patient_id"));
  const amount = money(text(form, "amount"));
  const payment_date = text(form, "payment_date") || todayIndia();
  const payment_category = text(form, "payment_category");
  if (!Number.isSafeInteger(patient_id) || patient_id <= 0 || amount === null || amount <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(payment_date)) throw new Error("भुगतान विवरण सही भरें।");
  if (!["clinic", "home_visit"].includes(payment_category)) throw new Error("भुगतान का प्रकार चुनें।");
  const { error } = await supabase.from("payments").insert({
    patient_id, amount, payment_date: new Date(payment_date + "T12:00:00+05:30").toISOString(),
    payment_method: text(form, "payment_method") || "Cash", payment_category,
    notes: text(form, "notes") || null
  });
  if (error) throw new Error("भुगतान सेव नहीं हुआ: " + error.message);
  revalidatePath("/payments"); revalidatePath("/reports"); revalidatePath("/billing");
}

export async function addHomeVisit(form: FormData) {
  const { supabase } = await requireUser();
  const patient_id = Number(text(form, "patient_id"));
  const visit_date = text(form, "visit_date");
  const fee = money(text(form, "fee"));
  if (!Number.isSafeInteger(patient_id) || patient_id <= 0 || !visit_date || fee === null) throw new Error("होम विजिट विवरण सही भरें।");
  const { error } = await supabase.from("home_visits").insert({
    patient_id, visit_date, fee, treatment: text(form, "treatment") || null,
    status: text(form, "status") || "Scheduled", notes: text(form, "notes") || null
  });
  if (error) throw new Error("होम विजिट सेव नहीं हुई: " + error.message);
  revalidatePath("/home-visits");
}

export async function addAppointment(form: FormData) {
  const { supabase, user } = await requireUser();
  const patient_name = text(form, "patient_name");
  const appointment_at = text(form, "appointment_at");
  if (patient_name.length < 2 || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(appointment_at)) throw new Error("मरीज का नाम और अपॉइंटमेंट समय भरें।");
  const { error } = await supabase.from("appointments").insert({
    patient_name, phone: text(form, "phone") || null,
    appointment_at: new Date(appointment_at + ":00+05:30").toISOString(),
    reason: text(form, "reason") || null, created_by: user.id
  });
  if (error) throw new Error("अपॉइंटमेंट सेव नहीं हुई: " + error.message);
  revalidatePath("/appointments");
}

export async function addExercise(form: FormData) {
  const { supabase, user } = await requireUser();
  const diagnosis = text(form, "diagnosis"), title_hi = text(form, "title_hi"), instructions_hi = text(form, "instructions_hi");
  if (!diagnosis || title_hi.length < 2 || instructions_hi.length < 5) throw new Error("बीमारी, व्यायाम का नाम और निर्देश भरें।");
  const { error } = await supabase.from("exercise_library").insert({
    diagnosis, title_hi, instructions_hi, rehab_phase: text(form, "rehab_phase") || "Initial",
    purpose_hi: text(form, "purpose_hi") || null, starting_position_hi: text(form, "starting_position_hi") || null,
    repetitions: text(form, "repetitions") || null, duration: text(form, "duration") || null,
    precautions_hi: text(form, "precautions_hi") || null, video_quality: text(form, "video_quality") || "720p",
    created_by: user.id
  });
  if (error) throw new Error("व्यायाम सेव नहीं हुआ: " + error.message);
  revalidatePath("/exercises");
}
