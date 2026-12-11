"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { isIsoDate, isLocalDateTime } from "@/lib/validation";
import { createHash, randomBytes, randomInt } from "node:crypto";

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
  if (full_name.length < 2 || (age !== null && (!Number.isInteger(age) || age < 0 || age > 120))) throw new Error("Enter a valid patient name and age.");
  const { error } = await supabase.from("patients").insert({
    full_name, phone: text(form, "phone") || null, age,
    gender: text(form, "gender") || null, address: text(form, "address") || null,
    diagnosis: text(form, "diagnosis") || null, medical_history: text(form, "medical_history") || null
  });
  if (error) throw new Error("Patient could not be saved: " + error.message);
  revalidatePath("/patients"); revalidatePath("/dashboard");
}

export async function addVisit(form: FormData) {
  const { supabase } = await requireUser();
  const patient_id = Number(text(form, "patient_id"));
  const visit_date = text(form, "visit_date");
  const attendance_status = text(form, "attendance_status");
  const fee = money(text(form, "fee"));
  const packageText = text(form, "package_id");
  const package_id = packageText ? Number(packageText) : null;
  if (!Number.isSafeInteger(patient_id) || patient_id <= 0 || !isIsoDate(visit_date)) throw new Error("Select a valid patient and date.");
  if (!["Present", "Absent", "Holiday"].includes(attendance_status) || fee === null) throw new Error("Select a valid attendance status and fee.");
  if (package_id !== null) {
    if (!Number.isSafeInteger(package_id) || package_id <= 0) throw new Error("Select a valid package.");
    const { data: selectedPackage, error: packageError } = await supabase.from("packages").select("id").eq("id", package_id).eq("patient_id", patient_id).maybeSingle();
    if (packageError) throw new Error("Could not verify the selected package. Please try again.");
    if (!selectedPackage) throw new Error("This package does not belong to the selected patient.");
  }
  const { error } = await supabase.from("visits").insert({
    patient_id, package_id, visit_date, attendance_status, treatment: text(form, "treatment") || null,
    fee: attendance_status === "Present" ? fee : 0, notes: text(form, "notes") || null
  });
  if (error) throw new Error("Session could not be saved: " + error.message);
  revalidatePath("/opd"); revalidatePath("/patients"); revalidatePath("/reports"); revalidatePath("/billing");
}

export async function addPayment(form: FormData) {
  const { supabase } = await requireUser();
  const patient_id = Number(text(form, "patient_id"));
  const amount = money(text(form, "amount"));
  const payment_date = text(form, "payment_date") || todayIndia();
  const payment_category = text(form, "payment_category");
  const homeVisitText = text(form, "home_visit_id");
  const home_visit_id = homeVisitText ? Number(homeVisitText) : null;
  const visitText = text(form, "visit_id");
  const visit_id = visitText ? Number(visitText) : null;
  const packageText = text(form, "package_id");
  const package_id = packageText ? Number(packageText) : null;
  if (!Number.isSafeInteger(patient_id) || patient_id <= 0 || amount === null || amount <= 0 || !isIsoDate(payment_date)) throw new Error("Enter valid payment details.");
  if (!["clinic", "home_visit"].includes(payment_category)) throw new Error("Select a payment category.");
  if (payment_category === "home_visit") {
    if (home_visit_id === null || !Number.isSafeInteger(home_visit_id) || home_visit_id <= 0) throw new Error("Select the relevant home visit for a home-visit payment.");
    const { data: linkedVisit, error: visitError } = await supabase.from("home_visits").select("id").eq("id", home_visit_id).eq("patient_id", patient_id).maybeSingle();
    if (visitError || !linkedVisit) throw new Error("The selected home visit does not belong to this patient.");
    if (visit_id !== null || package_id !== null) throw new Error("A home-visit payment cannot be linked to an OPD session or package.");
  } else {
    if (home_visit_id !== null) throw new Error("A home visit cannot be linked to a clinic payment.");
    if (visit_id !== null && package_id !== null) throw new Error("Link a clinic payment to either one OPD session or one package, not both.");
    if (visit_id !== null) {
      if (!Number.isSafeInteger(visit_id) || visit_id <= 0) throw new Error("Select a valid OPD session.");
      const { data: linkedSession, error: sessionError } = await supabase.from("visits").select("id").eq("id", visit_id).eq("patient_id", patient_id).maybeSingle();
      if (sessionError || !linkedSession) throw new Error("The selected OPD session does not belong to this patient.");
    }
    if (package_id !== null) {
      if (!Number.isSafeInteger(package_id) || package_id <= 0) throw new Error("Select a valid package.");
      const { data: linkedPackage, error: packageError } = await supabase.from("packages").select("id").eq("id", package_id).eq("patient_id", patient_id).maybeSingle();
      if (packageError || !linkedPackage) throw new Error("The selected package does not belong to this patient.");
    }
  }
  const { error } = await supabase.from("payments").insert({
    patient_id, amount, payment_date: new Date(payment_date + "T12:00:00+05:30").toISOString(),
    payment_method: text(form, "payment_method") || "Cash", payment_category, home_visit_id,
    visit_id: payment_category === "clinic" ? visit_id : null,
    package_id: payment_category === "clinic" ? package_id : null,
    notes: text(form, "notes") || null
  });
  if (error) throw new Error("Payment could not be saved: " + error.message);
  revalidatePath("/payments"); revalidatePath("/reports"); revalidatePath("/billing");
}

export async function addPackage(form: FormData) {
  const { supabase } = await requireUser();
  const patient_id = Number(text(form, "patient_id"));
  const package_name = text(form, "package_name");
  const total_sessions = Number(text(form, "total_sessions"));
  const package_amount = money(text(form, "package_amount"));
  const start_date = text(form, "start_date") || todayIndia();
  if (!Number.isSafeInteger(patient_id) || patient_id <= 0 || package_name.length < 2 || !Number.isInteger(total_sessions) || total_sessions < 1 || total_sessions > 500 || package_amount === null || !isIsoDate(start_date)) throw new Error("Enter valid package details.");
  const { error } = await supabase.from("packages").insert({ patient_id, package_name, total_sessions, package_amount, start_date });
  if (error) throw new Error("Package could not be saved: " + error.message);
  revalidatePath("/packages"); revalidatePath("/patients");
}

export async function addHomeVisit(form: FormData) {
  const { supabase } = await requireUser();
  const patient_id = Number(text(form, "patient_id"));
  const visit_date = text(form, "visit_date");
  const fee = money(text(form, "fee"));
  if (!Number.isSafeInteger(patient_id) || patient_id <= 0 || !isIsoDate(visit_date) || fee === null) throw new Error("Enter valid home visit details.");
  const status = text(form, "status") || "Scheduled";
  if (!["Scheduled", "Completed", "Cancelled"].includes(status)) throw new Error("Select a valid home visit status.");
  const { error } = await supabase.from("home_visits").insert({
    patient_id, visit_date, fee, treatment: text(form, "treatment") || null,
    status, notes: text(form, "notes") || null
  });
  if (error) throw new Error("Home visit could not be saved: " + error.message);
  revalidatePath("/home-visits");
}

export async function addAppointment(form: FormData) {
  const { supabase, user } = await requireUser();
  const patient_name = text(form, "patient_name");
  const appointment_at = text(form, "appointment_at");
  if (patient_name.length < 2 || !isLocalDateTime(appointment_at)) throw new Error("Enter a valid patient name and appointment date/time.");
  const { error } = await supabase.from("appointments").insert({
    patient_name, phone: text(form, "phone") || null,
    appointment_at: new Date(appointment_at + ":00+05:30").toISOString(),
    reason: text(form, "reason") || null, created_by: user.id
  });
  if (error) throw new Error("Appointment could not be saved: " + error.message);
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

export async function createExerciseMediaUpload(exerciseId: number, fileName: string, contentType: string, size: number) {
  const { supabase, user } = await requireUser();
  const { data: profile, error: profileError } = await supabase.from("user_profiles").select("role").eq("user_id", user.id).maybeSingle();
  if (profileError || profile?.role !== "owner") throw new Error("केवल Clinic Owner exercise media upload कर सकता है।");
  const allowedTypes: Record<string, string> = {
    "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp",
    "video/mp4": "mp4", "video/webm": "webm"
  };
  const extension = allowedTypes[contentType];
  if (!Number.isSafeInteger(exerciseId) || exerciseId <= 0 || !extension || !fileName.trim()) throw new Error("Invalid exercise media details.");
  const maxBytes = contentType.startsWith("video/") ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
  if (!Number.isSafeInteger(size) || size <= 0 || size > maxBytes) throw new Error("Media file size is outside the allowed limit.");
  const { data: exercise, error: exerciseError } = await supabase.from("exercise_library").select("id").eq("id", exerciseId).maybeSingle();
  if (exerciseError || !exercise) throw new Error("व्यायाम रिकॉर्ड नहीं मिला।");
  const path = `exercises/${exerciseId}/${crypto.randomUUID()}.${extension}`;
  const { data, error } = await supabase.storage.from("rehab-media").createSignedUploadUrl(path, { upsert: false });
  if (error || !data) throw new Error("Secure upload URL नहीं बन पाया।");
  return { path, token: data.token };
}

export async function finalizeExerciseMediaUpload(exerciseId: number, path: string) {
  const { supabase, user } = await requireUser();
  const { data: profile, error: profileError } = await supabase.from("user_profiles").select("role").eq("user_id", user.id).maybeSingle();
  if (profileError || profile?.role !== "owner") throw new Error("केवल Clinic Owner media attach कर सकता है।");
  if (!Number.isSafeInteger(exerciseId) || exerciseId <= 0 || !path.startsWith(`exercises/${exerciseId}/`) || path.includes("..")) throw new Error("Invalid media path.");
  const fileName = path.split("/").pop() ?? "";
  const { data: files, error: listError } = await supabase.storage.from("rehab-media").list(`exercises/${exerciseId}`, { search: fileName, limit: 10 });
  if (listError || !files?.some((file) => file.name === fileName)) throw new Error("Uploaded media file verify नहीं हो सकी।");
  const { data: exercise, error: exerciseError } = await supabase.from("exercise_library").select("media_path").eq("id", exerciseId).maybeSingle();
  if (exerciseError || !exercise) throw new Error("व्यायाम रिकॉर्ड नहीं मिला।");
  const { error: updateError } = await supabase.from("exercise_library").update({ media_path: path }).eq("id", exerciseId);
  if (updateError) throw new Error("Media path save नहीं हुआ: " + updateError.message);
  if (exercise.media_path && exercise.media_path !== path) await supabase.storage.from("rehab-media").remove([exercise.media_path]);
  revalidatePath("/exercises");
}
 
export async function revokePatientPortalAccess(form: FormData) {
  const { supabase, user } = await requireUser();
  const patient_id = Number(text(form, "patient_id"));
  const access_id = text(form, "access_id");
  if (!Number.isSafeInteger(patient_id) || patient_id <= 0 || !/^[0-9a-f-]{36}$/i.test(access_id)) throw new Error("Invalid portal access.");
  const { data: profile, error: profileError } = await supabase.from("user_profiles").select("role").eq("user_id", user.id).maybeSingle();
  if (profileError || !["owner", "staff"].includes(profile?.role ?? "")) throw new Error("Portal revoke करने की अनुमति नहीं है।");
  const { error } = await supabase.from("patient_portal_access").update({ revoked_at: new Date().toISOString() }).eq("id", access_id).eq("patient_id", patient_id).is("revoked_at", null);
  if (error) throw new Error("Portal access revoke नहीं हुआ: " + error.message);
  revalidatePath(`/patients/${patient_id}`);
}

export async function issuePatientPortalLink(form: FormData) {
  const { supabase, user } = await requireUser();
  const patient_id = Number(text(form, "patient_id"));
  if (!Number.isSafeInteger(patient_id) || patient_id <= 0) throw new Error("Invalid patient.");
  const { data: profile, error: profileError } = await supabase.from("user_profiles").select("role").eq("user_id", user.id).maybeSingle();
  if (profileError || !["owner", "staff"].includes(profile?.role ?? "")) throw new Error("Portal link जारी करने की अनुमति नहीं है।");
  const { data: patient, error: patientError } = await supabase.from("patients").select("id,phone").eq("id", patient_id).maybeSingle();
  if (patientError || !patient) throw new Error("मरीज का रिकॉर्ड नहीं मिला।");
  const token = randomBytes(32).toString("base64url");
  const pin = String(randomInt(0, 1000000)).padStart(6, "0");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const otpHash = createHash("sha256").update(pin).digest("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  const { error } = await supabase.from("patient_portal_access").insert({
    patient_id, token_hash: tokenHash, otp_hash: otpHash, otp_expires_at: otpExpiresAt,
    expires_at: expiresAt, max_views: 20, created_by: user.id
  });
  if (error) throw new Error("Portal link नहीं बन पाया: " + error.message);
  revalidatePath(`/patients/${patient_id}`);
  return { ok: true as const, token, pin, expiresAt, phone: patient.phone ?? "" };
}

export async function assignExerciseToPatient(form: FormData) {
  const { supabase, user } = await requireUser();
  const patient_id = Number(text(form, "patient_id"));
  const exercise_id = Number(text(form, "exercise_id"));
  const patient_notes_hi = text(form, "patient_notes_hi").slice(0, 1000) || null;
  if (!Number.isSafeInteger(patient_id) || patient_id <= 0 || !Number.isSafeInteger(exercise_id) || exercise_id <= 0) throw new Error("मरीज और व्यायाम चुनें।");
  const [{ data: patient }, { data: exercise }] = await Promise.all([
    supabase.from("patients").select("id").eq("id", patient_id).maybeSingle(),
    supabase.from("exercise_library").select("id,is_published").eq("id", exercise_id).maybeSingle()
  ]);
  if (!patient || !exercise || !exercise.is_published) throw new Error("मरीज या प्रकाशित व्यायाम उपलब्ध नहीं है।");
  const { error } = await supabase.from("patient_exercise_assignments").upsert({
    patient_id, exercise_id, assigned_by: user.id, is_active: true, patient_notes_hi
  }, { onConflict: "patient_id,exercise_id" });
  if (error) throw new Error("व्यायाम assign नहीं हुआ: " + error.message);
  revalidatePath(`/patients/${patient_id}`);
}

export async function deactivatePatientExercise(form: FormData) {
  const { supabase } = await requireUser();
  const patient_id = Number(text(form, "patient_id"));
  const assignment_id = Number(text(form, "assignment_id"));
  if (!Number.isSafeInteger(patient_id) || patient_id <= 0 || !Number.isSafeInteger(assignment_id) || assignment_id <= 0) throw new Error("Invalid assignment.");
  const { error } = await supabase.from("patient_exercise_assignments").update({ is_active: false }).eq("id", assignment_id).eq("patient_id", patient_id);
  if (error) throw new Error("Assignment update नहीं हुआ: " + error.message);
  revalidatePath(`/patients/${patient_id}`);
}

export async function updatePatient(form: FormData) {
  const { supabase } = await requireUser();
  const id = Number(text(form, "patient_id"));
  const full_name = text(form, "full_name");
  const ageText = text(form, "age");
  const age = ageText ? Number(ageText) : null;
  if (!Number.isSafeInteger(id) || id <= 0 || full_name.length < 2 ||
      (age !== null && (!Number.isInteger(age) || age < 0 || age > 120))) {
    throw new Error("Enter valid patient details.");
  }
  const { error } = await supabase.from("patients").update({
    full_name, phone: text(form, "phone") || null, age,
    gender: text(form, "gender") || null, address: text(form, "address") || null,
    diagnosis: text(form, "diagnosis") || null, medical_history: text(form, "medical_history") || null
  }).eq("id", id);
  if (error) throw new Error("Patient record could not be updated: " + error.message);
  revalidatePath("/patients");
  revalidatePath(`/patients/${id}`);
  revalidatePath("/billing");
}

export async function updateHomeVisitStatus(form: FormData) {
  const { supabase } = await requireUser();
  const id = Number(text(form, "id"));
  const status = text(form, "status");
  if (!Number.isSafeInteger(id) || id <= 0 || !["Scheduled", "Completed", "Cancelled"].includes(status)) throw new Error("Select a valid home visit status.");
  const { error } = await supabase.from("home_visits").update({ status }).eq("id", id);
  if (error) throw new Error("Status could not be updated: " + error.message);
  revalidatePath("/home-visits"); revalidatePath("/reports");
}

export async function updateAppointmentStatus(form: FormData) {
  const { supabase } = await requireUser();
  const id = Number(text(form, "id"));
  const status = text(form, "status");
  if (!Number.isSafeInteger(id) || id <= 0 || !["Scheduled", "Confirmed", "Completed", "Cancelled", "No Show"].includes(status)) throw new Error("Select a valid appointment status.");
  const { error } = await supabase.from("appointments").update({ status }).eq("id", id);
  if (error) throw new Error("अपॉइंटमेंट Status could not be updated: " + error.message);
  revalidatePath("/appointments");
}

export async function setExercisePublished(form: FormData) {
  const { supabase, user } = await requireUser();
  const id = Number(text(form, "id"));
  const is_published = text(form, "is_published") === "true";
  const { data: profile } = await supabase.from("user_profiles").select("role").eq("user_id", user.id).maybeSingle();
  if (profile?.role !== "owner") throw new Error("Only the clinic owner can publish exercises.");
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error("Invalid exercise record.");
  const { error } = await supabase.from("exercise_library").update({ is_published }).eq("id", id);
  if (error) throw new Error("व्यायाम Status could not be updated: " + error.message);
  revalidatePath("/exercises");
}
