import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { supabase } from "./supabase";
import "./style.css";

const CLINIC_NAME = "Kartikey Physiotherapy & Rehabilitation Clinic";
const CLINIC_ADDRESS =
  "Near Railway Station, Opposite to Nainital Bank, Lalkuan, District Nainital (Uttarakhand) – 262402";
const PHYSIOTHERAPIST = "Dr. Vinod Sharma (Physiotherapist, BPT)";
const REGISTRATION_NUMBER = "BPT/029";
const CLINIC_MOBILE = "9761230211";

function getLocalISODate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}


function sortAndNumberVisits(rows) {
  const sorted = [...(rows || [])].sort((a, b) => {
    const dateCompare = String(a.visit_date || "").localeCompare(
      String(b.visit_date || "")
    );

    if (dateCompare !== 0) return dateCompare;

    return Number(a.session_number || 0) -
           Number(b.session_number || 0);
  });

  let sessionNumber = 0;

  return sorted.map(v => {
    const isPresent =
      (v.attendance_status || "Present") === "Present";

    return {
      ...v,
      display_session_number: isPresent
        ? ++sessionNumber
        : null
    };
  });
}
function formatDisplayDate(dateValue) {
  if (!dateValue) return "—";

  const datePart = String(dateValue).slice(0, 10);
  const parts = datePart.split("-");

  if (parts.length === 3) {
    const [year, month, day] = parts;
    return `${day}-${month}-${year}`;
  }

  return datePart;
}
function App() {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [patients, setPatients] = useState([]);
  const [homeVisits, setHomeVisits] = useState([]);
  const [homeVisitForm, setHomeVisitForm] = useState({
    patient_id: "", visit_date: getLocalISODate(), status: "Completed",
    treatment: "", fee: "", payment_received: "", payment_method: "Cash", notes: ""
  });
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    full_name: "", phone: "", age: "", gender: "",
    address: "", diagnosis: "", medical_history: ""
  });

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [visits, setVisits] = useState([]);
  const [payments, setPayments] = useState([]);
  const [billFromDate, setBillFromDate] = useState("");
  const [billToDate, setBillToDate] = useState("");
const [billFromText, setBillFromText] = useState("");
const [billToText, setBillToText] = useState("");
  const [visitForm, setVisitForm] = useState({
    visit_date: getLocalISODate(),
    attendance_status: "Present",
    treatment: "",
    notes: "",
    fee: ""
  });

  const [paymentForm, setPaymentForm] = useState({
    amount: "",
    payment_method: "Cash",
    payment_date: getLocalISODate(),
    notes: ""
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [backupMessage, setBackupMessage] = useState("");
  const [backupBusy, setBackupBusy] = useState(false);
  const backupInputRef = useRef(null);
  const [reportMonth, setReportMonth] = useState(getLocalISODate().slice(0, 7));
  const [monthlyCollection, setMonthlyCollection] = useState({
    clinic: 0, home: 0, total: 0, paymentCount: 0
  });
  const [reportLoading, setReportLoading] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(err =>
        console.error("Service worker registration failed:", err)
      );
    }
    const handleInstallPrompt = event => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const handleInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };
    if (window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone === true) {
      setIsInstalled(true);
    }
    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecking(false);
    });

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, newSession) => {
        setSession(newSession);
      });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) {
      loadPatients();
      loadHomeVisits();
    }
  }, [session]);

  useEffect(() => {
    if (session && reportMonth) loadMonthlyCollection();
  }, [session, reportMonth]);

  async function installApp() {
    if (!installPrompt) {
      alert("Chrome में ऊपर ⋮ मेनू खोलें और Install app या Add to Home screen चुनें।");
      return;
    }
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice?.outcome === "accepted") setInstallPrompt(null);
  }

  async function login(e) {
    e.preventDefault();
    setLoginError("");
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    });

    if (error) setLoginError(error.message);
    else setSession(data.session);

    setLoading(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    setSession(null);
    setSelectedPatient(null);
  }

  async function loadMonthlyCollection() {
    setReportLoading(true);
    try {
      const [year, month] = reportMonth.split("-").map(Number);
      const nextMonth = month === 12
        ? `${year + 1}-01-01`
        : `${year}-${String(month + 1).padStart(2, "0")}-01`;
      const startDate = `${reportMonth}-01`;

      const { data, error } = await supabase
        .from("payments")
        .select("amount, payment_category, home_visit_id, payment_date")
        .gte("payment_date", startDate)
        .lt("payment_date", nextMonth);

      if (error) throw error;

      const totals = (data || []).reduce((acc, payment) => {
        const category = payment.payment_category ||
          (payment.home_visit_id ? "home_visit" : "clinic");
        const amount = Number(payment.amount || 0);
        if (category === "home_visit") acc.home += amount;
        else acc.clinic += amount;
        acc.paymentCount += 1;
        return acc;
      }, { clinic: 0, home: 0, paymentCount: 0 });

      setMonthlyCollection({
        ...totals,
        total: totals.clinic + totals.home
      });
    } catch (err) {
      setError("Monthly Collection Report: " + err.message);
    } finally {
      setReportLoading(false);
    }
  }

  const BACKUP_TABLES = [
    "patients", "packages", "visits", "home_visits", "appointments",
    "exercise_library", "patient_exercise_assignments", "payments",
    "payment_allocations", "clinic_settings"
  ];

  async function verifyClinicOwner() {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData?.user) {
      throw new Error("कृपया Owner Account से Login करें।");
    }
    const { data: profile, error: profileError } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("user_id", authData.user.id)
      .maybeSingle();
    if (profileError) throw profileError;
    if (profile?.role !== "owner") {
      throw new Error("Backup और Restore केवल Clinic Owner कर सकता है।");
    }
    return authData.user;
  }

  async function readAllBackupRows(table) {
    const orderColumn = table === "clinic_settings" ? "setting_key" : "id";
    const rows = [];
    for (let offset = 0; ; offset += 1000) {
      const { data, error } = await supabase
        .from(table)
        .select("*")
        .order(orderColumn, { ascending: true })
        .range(offset, offset + 999);
      if (error) throw new Error(table + ": " + error.message);
      rows.push(...(data || []));
      if (!data || data.length < 1000) break;
    }
    return rows;
  }

  function bytesToBase64(bytes) {
    let binary = "";
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
    }
    return btoa(binary);
  }

  function base64ToBytes(value) {
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index++) {
      bytes[index] = binary.charCodeAt(index);
    }
    return bytes;
  }

  async function exportClinicBackup() {
    setBackupBusy(true);
    setBackupMessage("");
    try {
      const user = await verifyClinicOwner();
      const results = await Promise.all(BACKUP_TABLES.map(table =>
        readAllBackupRows(table)
      ));
      const backup = {
        format: "kartikey-clinic-backup",
        version: 1,
        clinic: CLINIC_NAME,
        created_at: new Date().toISOString(),
        created_by: user.email || user.id,
        tables: {}
      };
      results.forEach((rows, index) => {
        backup.tables[BACKUP_TABLES[index]] = rows || [];
      });
      backup.counts = Object.fromEntries(
        BACKUP_TABLES.map(table => [table, backup.tables[table].length])
      );

      const passphrase = window.prompt(
        "Backup Encrypt करने के लिए कम से कम 12 अक्षर का Password बनाएँ। इसे अलग सुरक्षित जगह लिखकर रखें।"
      );
      if (passphrase === null) return;
      if (passphrase.length < 12) {
        throw new Error("Backup Password कम से कम 12 अक्षर का होना चाहिए।");
      }
      const confirmPassphrase = window.prompt("उसी Backup Password को दोबारा दर्ज करके Confirm करें।");
      if (confirmPassphrase === null) return;
      if (confirmPassphrase !== passphrase) {
        throw new Error("दोनों Password एक जैसे नहीं हैं। कृपया फिर से Backup बनाएँ।");
      }
      if (!window.crypto?.subtle) {
        throw new Error("इस Browser में Secure Encryption उपलब्ध नहीं है। HTTPS पर Chrome इस्तेमाल करें।");
      }

      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const keyMaterial = await crypto.subtle.importKey(
        "raw", new TextEncoder().encode(passphrase), "PBKDF2", false, ["deriveKey"]
      );
      const key = await crypto.subtle.deriveKey(
        { name: "PBKDF2", salt, iterations: 250000, hash: "SHA-256" },
        keyMaterial,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt"]
      );
      const ciphertext = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        key,
        new TextEncoder().encode(JSON.stringify(backup))
      );
      const encryptedBackup = {
        format: "kartikey-clinic-encrypted-backup",
        version: 1,
        algorithm: "AES-256-GCM",
        kdf: "PBKDF2-SHA-256",
        iterations: 250000,
        salt: bytesToBase64(salt),
        iv: bytesToBase64(iv),
        ciphertext: bytesToBase64(new Uint8Array(ciphertext))
      };
      const blob = new Blob([JSON.stringify(encryptedBackup, null, 2)], {
        type: "application/json"
      });
      if (blob.size > 50 * 1024 * 1024) {
        throw new Error("Backup 50 MB से बड़ा है। इसे छोटे हिस्सों में Export करने की सुविधा अभी उपलब्ध नहीं है।");
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      link.href = url;
      link.download = `kartikey-clinic-backup-${stamp}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setBackupMessage("Backup JSON डाउनलोड हो गया। इसे सुरक्षित स्थान पर रखें।");
    } catch (err) {
      setBackupMessage("Backup नहीं बन पाया: " + err.message);
    } finally {
      setBackupBusy(false);
    }
  }

  async function importClinicBackup(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBackupBusy(true);
    setBackupMessage("");
    try {
      await verifyClinicOwner();
      if (file.size > 50 * 1024 * 1024) {
        throw new Error("Backup फाइल 50 MB से बड़ी है।");
      }
      const fileData = JSON.parse(await file.text());
      let backup;
      if (fileData?.format === "kartikey-clinic-encrypted-backup" && fileData?.version === 1) {
        if (fileData.algorithm !== "AES-256-GCM" || fileData.kdf !== "PBKDF2-SHA-256") {
          throw new Error("Backup Encryption Format पहचाना नहीं गया।");
        }
        const iterations = Number(fileData.iterations);
        if (!Number.isInteger(iterations) || iterations < 100000 || iterations > 1000000) {
          throw new Error("Backup Encryption Settings मान्य नहीं हैं।");
        }
        const passphrase = window.prompt("इस Backup को खोलने के लिए Encryption Password दर्ज करें।");
        if (passphrase === null) return;
        const keyMaterial = await crypto.subtle.importKey(
          "raw", new TextEncoder().encode(passphrase), "PBKDF2", false, ["deriveKey"]
        );
        const key = await crypto.subtle.deriveKey(
          {
            name: "PBKDF2",
            salt: base64ToBytes(fileData.salt),
            iterations,
            hash: "SHA-256"
          },
          keyMaterial,
          { name: "AES-GCM", length: 256 },
          false,
          ["decrypt"]
        );
        try {
          const plaintext = await crypto.subtle.decrypt(
            { name: "AES-GCM", iv: base64ToBytes(fileData.iv) },
            key,
            base64ToBytes(fileData.ciphertext)
          );
          backup = JSON.parse(new TextDecoder().decode(plaintext));
        } catch {
          throw new Error("Password गलत है या Backup फाइल खराब है।");
        }
      } else if (fileData?.format === "kartikey-clinic-backup" && fileData?.version === 1) {
        const acceptPlain = window.confirm(
          "यह पुराना Backup बिना Encryption के है और इसमें मरीजों की निजी जानकारी हो सकती है। क्या आप इसे Restore करना चाहते हैं?"
        );
        if (!acceptPlain) return;
        backup = fileData;
      } else {
        throw new Error("यह Kartikey Clinic का मान्य Backup JSON नहीं है।");
      }

      if (!backup.tables || typeof backup.tables !== "object") {
        throw new Error("Backup में Table Data नहीं मिला।");
      }
      for (const table of BACKUP_TABLES) {
        if (!Array.isArray(backup.tables[table])) {
          throw new Error("Backup में " + table + " की सूची नहीं मिली।");
        }
      }
      const counts = BACKUP_TABLES.map(table =>
        table + ": " + backup.tables[table].length
      ).join("\n");
      const approved = window.confirm(
        "RESTORE केवल खाली नए Clinic Database में किया जा सकता है। " +
        "मौजूदा रिकॉर्ड overwrite या delete नहीं होंगे। यदि Database में पहले से डेटा है, Restore असफल होगा.\n\n" +
        "Backup रिकॉर्ड:\n" + counts + "\n\nक्या आप Restore जारी रखना चाहते हैं?"
      );
      if (!approved) return;

      const { data, error } = await supabase.rpc("import_clinic_backup", {
        p_data: backup.tables
      });
      if (error) throw error;
      setBackupMessage(data?.message || "Backup Restore पूरा हुआ।");
      await loadPatients();
      await loadMonthlyCollection();
    } catch (err) {
      setBackupMessage("Restore नहीं हुआ: " + err.message);
    } finally {
      setBackupBusy(false);
      if (backupInputRef.current) backupInputRef.current.value = "";
    }
  }

  async function loadPatients() {
    const { data, error } = await supabase
      .from("patients")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) setError(error.message);
    else setPatients(data || []);
  }

  async function loadHomeVisits() {
    const { data, error } = await supabase
      .from("home_visits")
      .select("*")
      .order("visit_date", { ascending: false })
      .limit(100);
    if (error) setError("Home Visit History: " + error.message);
    else setHomeVisits(data || []);
  }

  async function recordHomeVisitPayment(visit) {
    const rawAmount = window.prompt("कितनी Home Visit Payment प्राप्त हुई? (₹)");
    if (rawAmount === null) return;
    const amount = Number(rawAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      alert("कृपया सही Payment Amount दर्ज करें।");
      return;
    }
    const method = window.prompt("Payment Method लिखें (Cash / UPI / Card / Bank Transfer)", "Cash");
    if (method === null) return;
    setLoading(true);
    try {
      const { error } = await supabase.from("payments").insert([{
        patient_id: visit.patient_id,
        home_visit_id: visit.id,
        amount,
        payment_method: method.trim() || "Cash",
        payment_date: getLocalISODate(),
        payment_category: "home_visit",
        notes: "Home Visit collection"
      }]);
      if (error) throw error;
      setMessage("Home Visit Payment सफलतापूर्वक दर्ज हुई।");
      await loadMonthlyCollection();
    } catch (err) {
      setError("Home Visit Payment दर्ज नहीं हुई: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  async function addHomeVisit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    const fee = Number(homeVisitForm.fee || 0);
    const paid = Number(homeVisitForm.payment_received || 0);
    if (!homeVisitForm.patient_id) {
      setError("कृपया Home Visit के लिए Patient चुनें।");
      return;
    }
    if (fee < 0 || paid < 0) {
      setError("Fee और Payment शून्य से कम नहीं हो सकते।");
      return;
    }

    setLoading(true);
    try {
      const { data: visit, error: visitError } = await supabase
        .from("home_visits")
        .insert([{
          patient_id: Number(homeVisitForm.patient_id),
          visit_date: homeVisitForm.visit_date,
          status: homeVisitForm.status,
          treatment: homeVisitForm.treatment.trim() || null,
          fee,
          notes: homeVisitForm.notes.trim() || null,
          assigned_to: session?.user?.id || null
        }])
        .select("id")
        .single();
      if (visitError) throw visitError;

      if (paid > 0) {
        const { error: paymentError } = await supabase
          .from("payments")
          .insert([{
            patient_id: Number(homeVisitForm.patient_id),
            home_visit_id: visit.id,
            amount: paid,
            payment_method: homeVisitForm.payment_method,
            payment_date: homeVisitForm.visit_date,
            payment_category: "home_visit",
            notes: "Home Visit collection"
          }]);
        if (paymentError) {
          setMessage("Home Visit सेव हो गया, लेकिन Payment दर्ज नहीं हुई: " + paymentError.message);
        } else {
          setMessage("Home Visit और Payment दोनों सफलतापूर्वक सेव हो गए।");
        }
      } else {
        setMessage("Home Visit सेव हो गया। Payment बाद में दर्ज की जा सकती है।");
      }

      setHomeVisitForm({
        patient_id: "", visit_date: getLocalISODate(), status: "Completed",
        treatment: "", fee: "", payment_received: "", payment_method: "Cash", notes: ""
      });
      await loadHomeVisits();
      await loadMonthlyCollection();
    } catch (err) {
      setError("Home Visit सेव नहीं हुआ: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  async function nextPatientCode() {
    const { data, error } = await supabase
      .from("patients")
      .select("patient_code");

    if (error) throw error;

    let max = 0;

    (data || []).forEach(p => {
      const match = String(p.patient_code || "").match(/^K(\d+)$/i);
      if (match) max = Math.max(max, Number(match[1]));
    });

    return "K" + String(max + 1).padStart(3, "0");
  }

  async function addPatient(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!form.full_name.trim()) {
      setError("Patient का नाम लिखें।");
      return;
    }

    setLoading(true);

    try {
      const code = await nextPatientCode();

      const { error } = await supabase.from("patients").insert([{
        patient_code: code,
        full_name: form.full_name.trim(),
        phone: form.phone.trim() || null,
        age: form.age === "" ? null : Number(form.age),
        gender: form.gender || null,
        address: form.address.trim() || null,
        diagnosis: form.diagnosis.trim() || null,
        medical_history: form.medical_history.trim() || null
      }]);

      if (error) throw error;

      setForm({
        full_name: "", phone: "", age: "", gender: "",
        address: "", diagnosis: "", medical_history: ""
      });

      setMessage("Patient सेव हो गया। Patient Code: " + code);
      await loadPatients();

    } catch (err) {
      setError("Patient सेव नहीं हुआ: " + err.message);
    }

    setLoading(false);
  }

  async function openHistory(patient) {
    setSelectedPatient(patient);
    setVisits([]);
    setPayments([]);
    setError("");
    setMessage("");

    const [visitResult, paymentResult] = await Promise.all([
      supabase.from("visits").select("*")
        .eq("patient_id", patient.id)
        .order("session_number", { ascending: true }),

      supabase.from("payments").select("*")
        .eq("patient_id", patient.id)
        .order("payment_date", { ascending: false })
    ]);

    if (visitResult.error) {
      setError("Session History: " + visitResult.error.message);
    } else {
      setVisits(sortAndNumberVisits(visitResult.data || []));
    }

    if (paymentResult.error) {
      setError("Payment History: " + paymentResult.error.message);
    } else {
      setPayments(paymentResult.data || []);
    }
  }

  async function addVisit(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    const status = visitForm.attendance_status;

    if (status === "Present" && !visitForm.treatment.trim()) {
      setError("Present होने पर Treatment लिखें।");
      return;
    }

    setLoading(true);

    try {
      // पहले नया Attendance / Session सेव करें
      const { data, error } = await supabase
        .from("visits")
        .select("session_number")
        .eq("patient_id", selectedPatient.id);

      if (error) throw error;

      const max = (data || []).reduce(
        (n, v) => Math.max(n, Number(v.session_number) || 0),
        0
      );

      const isPresent = status === "Present";

      const { error: insertError } = await supabase
        .from("visits")
        .insert([{
          patient_id: selectedPatient.id,
          visit_date: visitForm.visit_date,
          attendance_status: status,
          treatment: isPresent
            ? visitForm.treatment.trim()
            : status,
          session_number: isPresent ? max + 1 : null,
          notes: visitForm.notes.trim() || null,
          fee: isPresent
            ? (visitForm.fee === "" ? null : Number(visitForm.fee))
            : 0
        }]);

      if (insertError) throw insertError;

      // अब मरीज के सभी रिकॉर्ड दोबारा प्राप्त करें
      const { data: allRows, error: historyError } = await supabase
        .from("visits")
        .select("id, visit_date, attendance_status, session_number")
        .eq("patient_id", selectedPatient.id);

      if (historyError) throw historyError;

      // तारीख के अनुसार क्रम लगाएँ
      // एक ही तारीख होने पर पुराना Session पहले रहेगा
      const sortedRows = [...(allRows || [])].sort((a, b) => {
        const dateCompare = String(a.visit_date || "").localeCompare(
          String(b.visit_date || "")
        );

        if (dateCompare !== 0) return dateCompare;

        return Number(a.session_number || 0) -
          Number(b.session_number || 0);
      });

      // केवल Present को Session Number दें
      let sessionNumber = 0;

      for (const row of sortedRows) {
        const isRowPresent =
          (row.attendance_status || "Present") === "Present";

        const newNumber = isRowPresent
          ? ++sessionNumber
          : null;

        const oldNumber = row.session_number == null
          ? null
          : Number(row.session_number);

        // केवल जरूरत होने पर Database अपडेट करें
        if (oldNumber !== newNumber) {
          const { error: updateError } = await supabase
            .from("visits")
            .update({ session_number: newNumber })
            .eq("id", row.id);

          if (updateError) throw updateError;
        }
      }

      setVisitForm({
        visit_date: getLocalISODate(),
        attendance_status: "Present",
        treatment: "",
        notes: "",
        fee: ""
      });

      await openHistory(selectedPatient);

      setMessage(
        isPresent
          ? "Session सेव हो गया। सभी Session Number तारीख के अनुसार अपडेट हो गए।"
          : status + " Attendance सेव हो गई। Session Number अपडेट हो गए।"
      );

    } catch (err) {
      setError("Attendance/Session सेव नहीं हुआ: " + err.message);
    }

    setLoading(false);
  }async function deleteVisit(visit) {
  const confirmed = window.confirm(
    `क्या आप ${formatDisplayDate(visit.visit_date)} का यह Session Delete करना चाहते हैं?`
  );

  if (!confirmed) return;

  setLoading(true);
  setError("");
  setMessage("");

  try {
    const { data, error } = await supabase
      .from("visits")
      .delete()
      .eq("id", visit.id)
      .select("id");

    if (error) throw error;

    if (!data || data.length === 0) {
      throw new Error("रिकॉर्ड Delete नहीं हुआ। Permission जाँचें।");
    }

    // बचे हुए Sessions की सूची लेकर क्रम दोबारा सही करें
    const { data: remainingVisits, error: fetchError } = await supabase
      .from("visits")
      .select("id, visit_date, attendance_status, session_number")
      .eq("patient_id", selectedPatient.id);

    if (fetchError) throw fetchError;

    const sortedVisits = [...(remainingVisits || [])].sort((a, b) => {
      const dateCompare = String(a.visit_date || "").localeCompare(
        String(b.visit_date || "")
      );

      if (dateCompare !== 0) return dateCompare;

      return Number(a.session_number || 0) -
        Number(b.session_number || 0);
    });

    let sessionNumber = 0;

    for (const row of sortedVisits) {
      if ((row.attendance_status || "Present") === "Present") {
        sessionNumber++;

        if (Number(row.session_number) !== sessionNumber) {
          const { error: updateError } = await supabase
            .from("visits")
            .update({ session_number: sessionNumber })
            .eq("id", row.id);

          if (updateError) throw updateError;
        }
      }
    }

    await openHistory(selectedPatient);
    setMessage("Session सफलतापूर्वक Delete हो गया।");

  } catch (err) {
    setError("Delete नहीं हुआ: " + err.message);
  } finally {
    setLoading(false);
  }
}

  

function updateBillDateInput(value, setText, setDate) {
  const raw = String(value || "").trim().slice(0, 10);
  let dayPart = "";
  let monthPart = "";
  let yearPart = "";

  // Accept 9-11-2026, 09-11-2026, 9112026 and 09112026.
  if (raw.includes("-") || raw.includes("/")) {
    const parts = raw.split(/[-/]/);
    if (parts.length !== 3) { setText(raw); setDate(""); return; }
    dayPart = (parts[0] || "").replace(/\D/g, "");
    monthPart = (parts[1] || "").replace(/\D/g, "");
    yearPart = (parts[2] || "").replace(/\D/g, "");
  } else {
    const digits = raw.replace(/\D/g, "");
    if (digits.length === 7) {
      dayPart = digits.slice(0, 1); monthPart = digits.slice(1, 3); yearPart = digits.slice(3, 7);
    } else if (digits.length === 8) {
      dayPart = digits.slice(0, 2); monthPart = digits.slice(2, 4); yearPart = digits.slice(4, 8);
    } else { setText(raw); setDate(""); return; }
  }

  if (!dayPart || dayPart.length > 2 || !monthPart || monthPart.length > 2 || yearPart.length !== 4) {
    setText(raw); setDate(""); return;
  }

  const day = Number(dayPart);
  const month = Number(monthPart);
  const year = Number(yearPart);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day) {
    setDate(String(year) + "-" + String(month).padStart(2, "0") + "-" + String(day).padStart(2, "0"));
    setText(String(day).padStart(2, "0") + "-" + String(month).padStart(2, "0") + "-" + String(year));
  } else {
    setText(raw); setDate("");
  }
}

function printPatientBill(mode, singleVisit = null) {
  const patient = selectedPatient;

  if (!patient) {
    alert("कृपया पहले Patient चुनें।");
    return;
  }

  if (mode === "single" && !singleVisit) {
  alert("कृपया पहले Session चुनें।");
  return;
}

const safe = value =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
  const money = value => Number(value || 0).toFixed(2);

  // पूरे मरीज के खाते के सभी Sessions
  const allVisits = [...visits].sort((a, b) => {
    const dateCompare = String(a.visit_date || "").localeCompare(
      String(b.visit_date || "")
    );

    if (dateCompare !== 0) return dateCompare;

    return Number(a.session_number || 0) -
      Number(b.session_number || 0);
  });

  // पूरे मरीज के खाते के सभी Payments
  const allPayments = [...payments].sort((a, b) =>
    String(a.payment_date || "").localeCompare(
      String(b.payment_date || "")
    )
  );

  // चुने हुए Bill के Sessions
  let billVisits = [...allVisits];

  if (mode === "single") {
    billVisits = allVisits.filter(v => v.id === singleVisit.id);
  }

  if (mode === "range") {
    billVisits = allVisits.filter(v =>
      v.visit_date >= billFromDate &&
      v.visit_date <= billToDate
    );
  }

  if (billVisits.length === 0) {
    alert("इस अवधि में कोई Session रिकॉर्ड नहीं मिला।");
    return;
  }

  // पूरे खाते का हिसाब
  const totalFee = allVisits.reduce(
    (sum, v) => sum + Number(v.fee || 0), 0
  );

  const totalPaid = allPayments.reduce(
    (sum, p) => sum + Number(p.amount || 0), 0
  );

  const balance = totalFee - totalPaid;

  // चुनी हुई अवधि के Payments
  const billPayments = mode === "range"
    ? allPayments.filter(p =>
        p.payment_date >= billFromDate &&
        p.payment_date <= billToDate
      )
    : allPayments;

  const billTotalFee = billVisits.reduce(
    (sum, v) => sum + Number(v.fee || 0), 0
  );

  const billTotalPaid = billPayments.reduce(
    (sum, p) => sum + Number(p.amount || 0), 0
  );

  const billDifference = billTotalFee - billTotalPaid;

  const rows = billVisits.map(v => `
    <tr>
      <td>${safe(v.display_session_number ?? v.session_number ?? "-")}</td>
      <td>${safe(formatDisplayDate(v.visit_date))}</td>
      <td>${safe(v.attendance_status || "Present")}</td>
      <td>${safe(v.treatment || "—")}</td>
      <td>₹${money(v.fee)}</td>
    </tr>
  `).join("");

  const paymentRows = billPayments.map(p => `
    <tr>
      <td>${safe(formatDisplayDate(p.payment_date))}</td>
      <td>₹${money(p.amount)}</td>
      <td>${safe(p.payment_method || "Cash")}</td>
    </tr>
  `).join("");

  const periodSummary = mode === "range" ? `
    <h3>Selected Period Summary</h3>
    <div class="summary">
      <p>From Date: ${safe(formatDisplayDate(billFromDate))}</p>
      <p>To Date: ${safe(formatDisplayDate(billToDate))}</p>
      <p>Total Sessions / Entries: ${billVisits.length}</p>
      <p>Present: ${billVisits.filter(v =>
        (v.attendance_status || "Present") === "Present"
      ).length}</p>
      <p>Absent: ${billVisits.filter(v =>
        v.attendance_status === "Absent"
      ).length}</p>
      <p>Holidays: ${billVisits.filter(v =>
        v.attendance_status === "Holiday"
      ).length}</p>
      <p>Period Session Fees: ₹${money(billTotalFee)}</p>
      <p>Payments Received in Period: ₹${money(billTotalPaid)}</p>
      <p class="balance">
        ${billDifference > 0 ? "Period Balance Due" :
          billDifference < 0 ? "Period Advance" : "Period No Due"}:
        ₹${money(Math.abs(billDifference))}
      </p>
    </div>
  ` : "";

  const billTitle = mode === "single"
    ? "SINGLE SESSION BILL"
    : mode === "range"
      ? "DATE TO DATE BILL"
      : "COMPLETE SESSION OF PHYSIOTHERAPY BILL";

  const billWindow = window.open("", "_blank");

  if (!billWindow) {
    alert("कृपया इस वेबसाइट के लिए Pop-ups Allow करें।");
    return;
  }

  billWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>${billTitle}</title>
      <meta charset="UTF-8">
      <style>
        body {
          font-family: Arial, sans-serif;
          padding: 24px;
          color: #202938;
          max-width: 900px;
          margin: 0 auto;
        }

        .clinic-header {
          text-align: center;
          border-bottom: 3px solid #174a72;
          padding-bottom: 14px;
        }

        .clinic-header h1 {
          margin: 0 0 8px;
          color: #174a72;
          font-size: 23px;
        }

        .clinic-header p {
          margin: 4px 0;
          line-height: 1.4;
        }

        h2 {
          text-align: center;
          color: #174a72;
        }

        h3 {
          color: #174a72;
          margin-top: 20px;
        }

        .patient-info p {
          text-align: left;
          margin: 7px 0;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 12px;
        }

        th, td {
          border: 1px solid #9aa8b5;
          padding: 9px 8px;
          text-align: left;
          font-size: 13px;
        }

        th {
          background: #eaf0f5;
        }

        .line {
          border-top: 1px solid #c4ced8;
          margin: 15px 0;
        }

        .summary {
          border: 1px solid #d5dee7;
          border-radius: 6px;
          padding: 10px 14px;
          margin-bottom: 15px;
        }

        .summary p {
          text-align: left;
          margin: 8px 0;
        }

        .balance {
          font-weight: bold;
          color: #9b2525;
        }

        .sign {
          display: flex;
          justify-content: space-between;
          margin-top: 75px;
        }

        .sign div {
          border-top: 1px solid #333;
          padding-top: 8px;
          width: 40%;
          text-align: center;
        }

        @media print {
          body {
            padding: 8mm;
          }

          tr {
            break-inside: avoid;
          }
        }
      </style>
    </head>

    <body>
      <div class="clinic-header">
        <h1>${safe(CLINIC_NAME)}</h1>
        <p>${safe(CLINIC_ADDRESS)}</p>
        <p><strong>${safe(PHYSIOTHERAPIST)}</strong></p>
        <p>
          Registration No.: ${safe(REGISTRATION_NUMBER)}
          | Mobile: ${safe(CLINIC_MOBILE)}
        </p>
      </div>

      <div class="line"></div>

      <h2>${billTitle}</h2>

      <div class="patient-info">
        <p><b>Patient Code:</b> ${safe(patient.patient_code)}</p>
        <p><b>Patient Name:</b> ${safe(patient.full_name)}</p>
        <p><b>Mobile:</b> ${safe(patient.phone)}</p>
        <p><b>Diagnosis:</b> ${safe(patient.diagnosis)}</p>
      </div>

      <div class="line"></div>

      ${periodSummary}

      <h3>Session Details</h3>
      <table>
        <tr>
          <th>Session</th>
          <th>Date</th>
          <th>Attendance</th>
          <th>Treatment</th>
          <th>Fee</th>
        </tr>
        ${rows}
      </table>

      <h3>Patient Account Summary (All Dates)</h3>
      <div class="summary">
        <p>Total Session Fees: ₹${money(totalFee)}</p>
        <p>Total Paid: ₹${money(totalPaid)}</p>
        <p class="balance">
          ${balance > 0 ? "Balance Due" :
            balance < 0 ? "Advance Payment" : "No Due"}:
          ₹${money(Math.abs(balance))}
        </p>
      </div>

      <h3>
        ${mode === "range"
          ? "Payment History (Selected Period)"
          : "Payment History (All Dates)"}
      </h3>

      <table>
        <tr>
          <th>Date</th>
          <th>Amount</th>
          <th>Method</th>
        </tr>
        ${paymentRows ||
          "<tr><td colspan='3'>No payment recorded</td></tr>"}
      </table>

      <div class="sign">
        <div>Patient Signature</div>
        <div>Clinic Signature</div>
      </div>

      <script>
        window.onload = function() {
          window.print();
        };
      <\/script>
    </body>
    </html>
  `);

  billWindow.document.close();
}

 
  function printSessionBill(visit) {
    printPatientBill("single", visit);
  }

  async function addPayment(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    const amount = Number(paymentForm.amount);

    if (!amount || amount <= 0) {
      setError("कृपया सही Payment Amount भरें।");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.from("payments").insert([{
        patient_id: selectedPatient.id,
        amount,
        payment_method: paymentForm.payment_method,
        payment_date: paymentForm.payment_date,
        notes: paymentForm.notes.trim() || null
      }]);

      if (error) throw error;

      setPaymentForm({
        amount: "",
        payment_method: "Cash",
        payment_date: getLocalISODate(),
        notes: ""
      });

      setMessage("Payment सफलतापूर्वक सेव हो गई।");
      await openHistory(selectedPatient);

    } catch (err) {
      setError("Payment सेव नहीं हुई: " + err.message);
    }

    setLoading(false);
  }

  const totalFee = visits.reduce(
    (sum, v) => sum + (Number(v.fee) || 0), 0
  );

  const totalPaid = payments.reduce(
    (sum, p) => sum + (Number(p.amount) || 0), 0
  );

  const balance = totalFee - totalPaid;

  function openWhatsAppPaymentReminder() {
    const rawPhone = String(selectedPatient?.phone || "").replace(/\D/g, "");
    let phone = rawPhone;
    if (phone.startsWith("0")) phone = phone.slice(1);
    if (phone.length === 10) phone = "91" + phone;
    if (!phone || phone.length < 11 || phone.length > 15) {
      alert("इस मरीज का सही मोबाइल नंबर दर्ज नहीं है। पहले Patient Details में नंबर अपडेट करें।");
      return;
    }

    const message = [
      "नमस्ते " + (selectedPatient.full_name || "जी") + " जी,",
      "यह संदेश Kartikey Physiotherapy & Rehabilitation Clinic, Lalkuan की ओर से है।",
      "आपके Physiotherapy Sessions का कुल शुल्क: ₹" + totalFee.toFixed(2),
      "अब तक जमा राशि: ₹" + totalPaid.toFixed(2),
      "शेष राशि: ₹" + balance.toFixed(2),
      "कृपया सुविधा अनुसार भुगतान करें। किसी जानकारी के लिए क्लिनिक से संपर्क करें।",
      "धन्यवाद।",
      "Dr. Vinod Sharma (Physiotherapist, BPT)",
      "Near Railway Station, Opposite to Nainital Bank, Lalkuan, Nainital, Uttarakhand"
    ].join("\n");

    const url = "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  const nextSessionNumber =
  visits.filter(v =>
    (v.attendance_status || "Present") === "Present" &&
    v.visit_date <= visitForm.visit_date
  ).length + 1;

  const filtered = patients.filter(p => {
    const q = search.toLowerCase();

    return String(p.full_name || "").toLowerCase().includes(q) ||
      String(p.patient_code || "").toLowerCase().includes(q) ||
      String(p.phone || "").includes(q);
  });

  if (checking) {
    return <div className="app">Loading...</div>;
  }

  if (!session) {
    return (
      <div className="app">
        <header className="header">
          <div className="logo">K</div>

          <div>
            <h1>{CLINIC_NAME}</h1>
            <p>{CLINIC_ADDRESS}</p>
            <p>Lalkuan — OPD Management System</p>
          </div>
        </header>

        <section className="card">
          <h2>Owner Login</h2>

          <form className="patient-form" onSubmit={login}>
            <label>Email</label>

            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />

            <label>Password</label>

            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />

            {loginError && (
              <p style={{ color: "red" }}>{loginError}</p>
            )}

            <button disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <div className="logo">K</div>

        <div>
          <h1>{CLINIC_NAME}</h1>
          <p>{CLINIC_ADDRESS}</p>
          <p>Lalkuan — OPD Management System</p>
          <p>
            {PHYSIOTHERAPIST} |
            Reg. No.: {REGISTRATION_NUMBER} |
            {CLINIC_MOBILE}
          </p>
        </div>

        {!isInstalled && (
          <button type="button" onClick={installApp}>
            {installPrompt ? "Install App" : "Install / Add to Home Screen"}
          </button>
        )}
        <button onClick={logout}>Logout</button>
      </header>

      <section className="card">
        <h2>Monthly Collection Report</h2>
        <label htmlFor="report-month">Select Month</label>
        <input
          id="report-month"
          type="month"
          value={reportMonth}
          onChange={e => setReportMonth(e.target.value)}
          style={{ maxWidth: "240px" }}
        />
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Collection Type</th><th>Amount</th></tr></thead>
            <tbody>
              <tr><td>Clinic Visits</td><td>₹{monthlyCollection.clinic.toFixed(2)}</td></tr>
              <tr><td>Home Visits</td><td>₹{monthlyCollection.home.toFixed(2)}</td></tr>
              <tr><th>Total Collection</th><th>₹{monthlyCollection.total.toFixed(2)}</th></tr>
            </tbody>
          </table>
        </div>
        <p>{reportLoading ? "Report लोड हो रही है..." : `कुल ${monthlyCollection.paymentCount} Payment Entries`}</p>
        <button type="button" onClick={loadMonthlyCollection} disabled={reportLoading}>
          Refresh Monthly Report
        </button>
      </section>

      <section className="card">
        <h2>Home Visit Entry & Collection</h2>
        <form className="patient-form" onSubmit={addHomeVisit}>
          <label>Patient *</label>
          <select
            value={homeVisitForm.patient_id}
            onChange={e => setHomeVisitForm({ ...homeVisitForm, patient_id: e.target.value })}
            required
          >
            <option value="">Select Patient</option>
            {patients.map(patient => (
              <option key={patient.id} value={patient.id}>
                {patient.patient_code} — {patient.full_name}
              </option>
            ))}
          </select>
          <label>Home Visit Date *</label>
          <input type="date" value={homeVisitForm.visit_date}
            onChange={e => setHomeVisitForm({ ...homeVisitForm, visit_date: e.target.value })} required />
          <label>Status</label>
          <select value={homeVisitForm.status}
            onChange={e => setHomeVisitForm({ ...homeVisitForm, status: e.target.value })}>
            <option value="Completed">Completed</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <label>Treatment</label>
          <input value={homeVisitForm.treatment}
            onChange={e => setHomeVisitForm({ ...homeVisitForm, treatment: e.target.value })}
            placeholder="Physiotherapy treatment" />
          <label>Home Visit Fee (₹)</label>
          <input type="number" min="0" step="0.01" value={homeVisitForm.fee}
            onChange={e => setHomeVisitForm({ ...homeVisitForm, fee: e.target.value })} />
          <label>Payment Received Now (₹)</label>
          <input type="number" min="0" step="0.01" value={homeVisitForm.payment_received}
            onChange={e => setHomeVisitForm({ ...homeVisitForm, payment_received: e.target.value })}
            placeholder="0 if unpaid" />
          <label>Payment Method</label>
          <select value={homeVisitForm.payment_method}
            onChange={e => setHomeVisitForm({ ...homeVisitForm, payment_method: e.target.value })}>
            <option>Cash</option><option>UPI</option><option>Card</option><option>Bank Transfer</option>
          </select>
          <label>Notes</label>
          <textarea value={homeVisitForm.notes}
            onChange={e => setHomeVisitForm({ ...homeVisitForm, notes: e.target.value })} />
          <button type="submit" disabled={loading}>Save Home Visit</button>
        </form>
        <h3>Recent Home Visits</h3>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Date</th><th>Patient</th><th>Status</th><th>Fee</th><th>Action</th></tr></thead>
            <tbody>
              {homeVisits.map(visit => {
                const patient = patients.find(item => item.id === visit.patient_id);
                return <tr key={visit.id}>
                  <td>{formatDisplayDate(visit.visit_date)}</td>
                  <td>{patient ? patient.full_name : "Patient #" + visit.patient_id}</td>
                  <td>{visit.status}</td>
                  <td>₹{Number(visit.fee || 0).toFixed(2)}</td>
                  <td><button type="button" disabled={loading} onClick={() => recordHomeVisitPayment(visit)}>Add Payment</button></td>
                </tr>;
              })}
              {homeVisits.length === 0 && <tr><td colSpan="5">No Home Visits Recorded</td></tr>}
            </tbody>
          </table>
        </div>
        <h2>Secure Data Backup / Restore</h2>
        <p>Backup में मरीज, Sessions, Payments, Home Visits, Packages और Clinic की संबंधित जानकारी AES-256 Encryption के साथ JSON फाइल में सुरक्षित होगी। Login Profiles, OTP Tokens, Patient Portal Access Logs और Security Audit Logs सुरक्षा कारणों से शामिल नहीं हैं।</p>
        <button type="button" onClick={exportClinicBackup} disabled={backupBusy}>
          {backupBusy ? "Please wait..." : "Download Clinic Data Backup (JSON)"}
        </button>
        <hr />
        <p><strong>महत्वपूर्ण:</strong> Encryption Password के बिना Backup Restore नहीं हो सकता। Password को Backup फाइल से अलग सुरक्षित रखें।</p>
        <p><strong>Restore सुरक्षा:</strong> Restore केवल खाली नए Database में होगा। मौजूदा मरीज या भुगतान रिकॉर्ड को overwrite/delete नहीं किया जाएगा। पहले से डेटा होने पर Database Restore को रोक देगा।</p>
        <input
          ref={backupInputRef}
          type="file"
          accept=".json,application/json"
          onChange={importClinicBackup}
          disabled={backupBusy}
        />
        {backupMessage && <p role="status">{backupMessage}</p>}
      </section>

      {error && (
        <div className="card" style={{ color: "red" }}>
          {error}
        </div>
      )}

      {message && (
        <div className="card" style={{ color: "green" }}>
          {message}
        </div>
      )}

      {!selectedPatient && (
        <>
          <section className="card">
            <h2>Add New Patient</h2>

            <form className="patient-form" onSubmit={addPatient}>
              <label>Patient Name *</label>

              <input
                value={form.full_name}
                onChange={e => setForm({
                  ...form, full_name: e.target.value
                })}
                required
              />

              <label>Mobile Number</label>

              <input
                value={form.phone}
                onChange={e => setForm({
                  ...form, phone: e.target.value
                })}
              />

              <label>Age</label>

              <input
                type="number"
                value={form.age}
                onChange={e => setForm({
                  ...form, age: e.target.value
                })}
              />

              <label>Gender</label>

              <select
                value={form.gender}
                onChange={e => setForm({
                  ...form, gender: e.target.value
                })}
              >
                <option value="">Select Gender</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>

              <label>Address</label>

              <input
                value={form.address}
                onChange={e => setForm({
                  ...form, address: e.target.value
                })}
              />

              <label>Diagnosis / Problem</label>

              <input
                value={form.diagnosis}
                onChange={e => setForm({
                  ...form, diagnosis: e.target.value
                })}
              />

              <label>Medical History</label>

              <textarea
                value={form.medical_history}
                onChange={e => setForm({
                  ...form, medical_history: e.target.value
                })}
              />

              <button disabled={loading}>Save Patient</button>
            </form>
          </section>

          <section className="card patient-list">
            <h2>Patient List</h2>
            <p>Total Patients: {patients.length}</p>

            <input
              placeholder="Search name, code or phone"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Patient Code</th>
                    <th>Patient Name</th>
                    <th>Mobile</th>
                    <th>Diagnosis</th>
                    <th>History</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map(p => (
                    <tr key={p.id}>
                      <td>{p.patient_code}</td>

                      <td>
                        <button
                          type="button"
                          onClick={() => openHistory(p)}
                          style={{
                            background: "none",
                            color: "#075fbd",
                            padding: 0
                          }}
                        >
                          {p.full_name}
                        </button>
                      </td>

                      <td>{p.phone || "—"}</td>
                      <td>{p.diagnosis || "—"}</td>

                      <td>
                        <button onClick={() => openHistory(p)}>
                          Open History
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {selectedPatient && (
        <section className="card">
          <button onClick={() => {
            setSelectedPatient(null);
            setError("");
            setMessage("");
          }}>
            ← Back to Patient List
          </button>

          <h2>Patient History</h2>

          <p>
            <strong>Patient Code:</strong>{" "}
            {selectedPatient.patient_code}
          </p>

          <p>
            <strong>Name:</strong> {selectedPatient.full_name}
          </p>

          <p>
            <strong>Mobile:</strong> {selectedPatient.phone || "—"}
          </p>

          <p>
            <strong>Age:</strong> {selectedPatient.age ?? "—"}
          </p>

          <p>
            <strong>Gender:</strong> {selectedPatient.gender || "—"}
          </p>

          <p>
            <strong>Diagnosis:</strong>{" "}
            {selectedPatient.diagnosis || "—"}
          </p>

          <p>
            <strong>Medical History:</strong>{" "}
            {selectedPatient.medical_history || "—"}
          </p>

          {balance > 0 && selectedPatient.phone && (
            <button type="button" onClick={openWhatsAppPaymentReminder}>
              WhatsApp Payment Reminder
            </button>
          )}

          <hr />

          <h2>Daily Attendance / Session</h2>

          <p>
            Next Session Number: <strong>{nextSessionNumber}</strong>
          </p>

          <form className="patient-form" onSubmit={addVisit}>
            <label>Date *</label>

            <input
              type="date"
              value={visitForm.visit_date}
              onChange={e => setVisitForm({
                ...visitForm, visit_date: e.target.value
              })}
              required
            />

            <label>Attendance Status *</label>

            <select
              value={visitForm.attendance_status}
              onChange={e => setVisitForm({
                ...visitForm,
                attendance_status: e.target.value
              })}
              required
            >
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Holiday">Holiday (Sunday / Other)</option>
            </select>

            {visitForm.attendance_status === "Present" && (
              <>
                <label>Treatment *</label>

                <input
                  value={visitForm.treatment}
                  onChange={e => setVisitForm({
                    ...visitForm, treatment: e.target.value
                  })}
                  placeholder="IFT, Ultrasound, Exercise"
                  required
                />

                <label>Session Fee (₹)</label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={visitForm.fee}
                  onChange={e => setVisitForm({
                    ...visitForm, fee: e.target.value
                  })}
                />
              </>
            )}


            <label>Notes</label>

            <textarea
              rows={3}
              value={visitForm.notes}
              onChange={e => setVisitForm({
                ...visitForm,
                notes: e.target.value
              })}
            />

            <button type="submit">
              Save Daily Session
            </button>
          </form>


          <h3>Previous Sessions & Attendance</h3>

          <div style={{ margin: "15px 0", padding: "15px", border: "1px solid #ccc", borderRadius: "8px" }}>
            <h3>Patient Bill Options</h3>
            <button type="button" onClick={() => printPatientBill("all")}>
              Complete Session of Physiotherapy Bill PDF
            </button>
            <div style={{ marginTop: "12px" }}>
              <label>From Date (DD-MM-YYYY)</label>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <input type="text" inputMode="numeric" placeholder="DD-MM-YYYY" maxLength={10}
                  style={{ flex: 1, minWidth: 0 }}
                  value={billFromText}
                  onChange={e => updateBillDateInput(e.target.value, setBillFromText, setBillFromDate)}
                  onBlur={e => updateBillDateInput(e.target.value, setBillFromText, setBillFromDate)}
                />
                <input type="date" aria-label="From Date calendar" value={billFromDate}
                  style={{ width: "42px", minWidth: "42px", padding: "8px", cursor: "pointer" }}
                  onChange={e => {
                    setBillFromDate(e.target.value);
                    setBillFromText(e.target.value ? formatDisplayDate(e.target.value) : "");
                  }}
                />
              </div>
              <label>To Date (DD-MM-YYYY)</label>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <input type="text" inputMode="numeric" placeholder="DD-MM-YYYY" maxLength={10}
                  style={{ flex: 1, minWidth: 0 }}
                  value={billToText}
                  onChange={e => updateBillDateInput(e.target.value, setBillToText, setBillToDate)}
                  onBlur={e => updateBillDateInput(e.target.value, setBillToText, setBillToDate)}
                />
                <input type="date" aria-label="To Date calendar" value={billToDate}
                  style={{ width: "42px", minWidth: "42px", padding: "8px", cursor: "pointer" }}
                  onChange={e => {
                    setBillToDate(e.target.value);
                    setBillToText(e.target.value ? formatDisplayDate(e.target.value) : "");
                  }}
                />
              </div>
              <button type="button" onClick={() => {
                if (!billFromDate || !billToDate) { alert("कृपया From Date और To Date दोनों चुनें।"); return; }
                if (billFromDate > billToDate) { alert("From Date, To Date से पहले या बराबर होनी चाहिए।"); return; }
                printPatientBill("range");
              }}>
                Date-to-Date Bill PDF
              </button>
            </div>
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Session No.</th>
                  <th>Date</th>
                  <th>Attendance</th>
                  <th>Treatment</th>
                  <th>Fee</th>
                  <th>Notes</th>
                  <th>Bill PDF</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {visits.length > 0 ? (
                  visits.map((v, index) => (
                    <tr key={v.id || index}>
                      <td>{v.display_session_number || "—"}</td>
                      <td>
                        {String(v.visit_date || "")
                          .slice(0, 10)
                          .split("-")
                          .reverse()
                          .join("-")}
                      </td>
                      <td>{v.attendance_status || "—"}</td>
                      <td>{v.treatment || "—"}</td>
                      <td>
                        ₹{Number(v.fee || 0).toFixed(2)}
                      </td>
                      <td>{v.notes || "—"}</td>
                      <td><button type="button" onClick={() => printSessionBill(v)}>Print / Save PDF</button></td>
                      <td>
  <button
    type="button"
    disabled={loading}
    onClick={() => deleteVisit(v)}
    style={{ background: "#dc2626", color: "white" }}
  >
    Delete
  </button>
</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8">
                      No Previous Sessions Found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <hr />

          <h2>Payment & Balance</h2>

          <div className="card">
            <p>
              <strong>Total Session Fees:</strong>{" "}
              ₹{totalFee.toFixed(2)}
            </p>

            <p>
              <strong>Total Paid:</strong>{" "}
              ₹{totalPaid.toFixed(2)}
            </p>

            <p style={{ color: balance > 0 ? "red" : "green" }}>
              <strong>
                {balance > 0 ? "Balance Due:" : "Advance / No Due:"}
              </strong>
              {" ₹" + Math.abs(balance).toFixed(2)}
            </p>
          </div>

          <h3>Add New Payment</h3>

          <form className="patient-form" onSubmit={addPayment}>
            <label>Payment Amount (₹) *</label>

            <input
              type="number"
              min="0.01"
              step="0.01"
              value={paymentForm.amount}
              onChange={e => setPaymentForm({
                ...paymentForm, amount: e.target.value
              })}
              placeholder="Payment Amount"
              required
            />

            <label>Payment Date *</label>

            <input
              type="date"
              value={paymentForm.payment_date}
              onChange={e => setPaymentForm({
                ...paymentForm, payment_date: e.target.value
              })}
              required
            />

            <label>Payment Method</label>

            <select
              value={paymentForm.payment_method}
              onChange={e => setPaymentForm({
                ...paymentForm, payment_method: e.target.value
              })}
            >
              <option>Cash</option>
              <option>UPI</option>
              <option>Card</option>
              <option>Bank Transfer</option>
            </select>

            <label>Notes</label>

            <textarea
              value={paymentForm.notes}
              onChange={e => setPaymentForm({
                ...paymentForm, notes: e.target.value
              })}
              placeholder="Payment की जानकारी"
            />

            <button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save Payment"}
            </button>
          </form>

          <h3>Payment History</h3>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Notes</th>
                </tr>
              </thead>

              <tbody>
                {payments.map(p => (
                  <tr key={p.id}>
                    <td>{p.payment_date}</td>
                    <td>₹{Number(p.amount).toFixed(2)}</td>
                    <td>{p.payment_method || "Cash"}</td>
                    <td>{p.notes || "—"}</td>
                  </tr>
                ))}

                {payments.length === 0 && (
                  <tr>
                    <td colSpan="4">
                      अभी कोई Payment दर्ज नहीं है।
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <footer style={{ textAlign: "center", padding: "20px" }}>
        {CLINIC_NAME}
        <br />
        {PHYSIOTHERAPIST} | Reg. No.: {REGISTRATION_NUMBER} | {CLINIC_MOBILE}
      </footer>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
