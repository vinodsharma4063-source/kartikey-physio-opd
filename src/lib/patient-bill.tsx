import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { clinic } from "@/lib/clinic";
import { calculateBalance } from "@/lib/billing";

type Patient = { patient_code: string | null; full_name: string; phone: string | null; address: string | null; diagnosis: string | null };
type Visit = { visit_date: string; session_number: number | null; attendance_status: string; treatment: string | null; fee: number | string | null };
type Payment = { payment_date: string | null; amount: number | string; payment_method: string | null; payment_category?: string | null; visit_id?: number | null; package_id?: number | null; home_visit_id?: number | null };

const styles = StyleSheet.create({
  page: { padding: 34, fontSize: 9, color: "#172033", fontFamily: "Helvetica" },
  clinic: { fontSize: 15, fontWeight: 700, textAlign: "center", marginBottom: 4 },
  address: { fontSize: 8, textAlign: "center", color: "#475569", marginBottom: 3 },
  doctor: { fontSize: 9, textAlign: "center", marginBottom: 14 },
  title: { fontSize: 13, fontWeight: 700, textAlign: "center", marginBottom: 12 },
  period: { fontSize: 9, textAlign: "center", marginBottom: 10, color: "#475569" },
  row: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#cbd5e1", paddingVertical: 6 },
  cell: { flex: 1, paddingHorizontal: 3 },
  head: { backgroundColor: "#eaf1f8", fontWeight: 700 },
  section: { marginTop: 14, marginBottom: 5, fontSize: 11, fontWeight: 700 },
  total: { marginTop: 12, padding: 8, backgroundColor: "#f1f5f9", fontSize: 10 },
  footer: { position: "absolute", bottom: 22, left: 34, right: 34, textAlign: "center", fontSize: 7, color: "#64748b" }
});

export function PatientBill({ patient, visits, payments, period }: { patient: Patient; visits: Visit[]; payments: Payment[]; period?: string }) {
  const fees = visits.reduce((sum, item) => sum + Number(item.fee ?? 0), 0);
  const paid = payments.filter(p => !p.payment_category || p.payment_category === "clinic").reduce((sum, item) => sum + Number(item.amount ?? 0), 0);
  const balance = calculateBalance(fees, paid);
  return <Document title={`Patient Bill - ${patient.full_name}`}>
    <Page size="A4" style={styles.page}>
      <Text style={styles.clinic}>{clinic.name}</Text>
      <Text style={styles.address}>{clinic.address}</Text>
      <Text style={styles.doctor}>{clinic.physiotherapist} | {clinic.registrationAuthority} | Reg. No. {clinic.registrationNumber}</Text>
      <Text style={styles.title}>PATIENT SESSION STATEMENT</Text>
      {period ? <Text style={styles.period}>Period: {period}</Text> : null}
      <Text>Patient: {patient.full_name} ({patient.patient_code ?? "—"})</Text>
      <Text>Mobile: {patient.phone ?? "—"}    Diagnosis: {patient.diagnosis ?? "—"}</Text>
      <Text>Address: {patient.address ?? "—"}</Text>
      <Text style={styles.section}>Session Details</Text>
      <View style={[styles.row, styles.head]}><Text style={styles.cell}>Date</Text><Text style={styles.cell}>Session</Text><Text style={styles.cell}>Status</Text><Text style={styles.cell}>Treatment</Text><Text style={styles.cell}>Fee (INR)</Text></View>
      {visits.map((v, i) => <View key={i} style={styles.row}><Text style={styles.cell}>{v.visit_date}</Text><Text style={styles.cell}>{v.session_number ?? "—"}</Text><Text style={styles.cell}>{v.attendance_status}</Text><Text style={styles.cell}>{v.treatment ?? "—"}</Text><Text style={styles.cell}>{Number(v.fee ?? 0).toFixed(2)}</Text></View>)}
      <Text style={styles.section}>Payment History</Text>
      <View style={[styles.row, styles.head]}><Text style={styles.cell}>Date</Text><Text style={styles.cell}>Method</Text><Text style={styles.cell}>Linked To</Text><Text style={styles.cell}>Amount (INR)</Text></View>
      {payments.filter(p => !p.payment_category || p.payment_category === "clinic").map((p, i) => <View key={i} style={styles.row}><Text style={styles.cell}>{p.payment_date ? new Date(p.payment_date).toLocaleDateString("en-IN",{timeZone:"Asia/Kolkata"}) : "—"}</Text><Text style={styles.cell}>{p.payment_method ?? "—"}</Text><Text style={styles.cell}>{p.visit_id != null ? `OPD Session #${p.visit_id}` : p.package_id != null ? `Package #${p.package_id}` : p.home_visit_id != null ? `Home Visit #${p.home_visit_id}` : "Clinic / Unlinked"}</Text><Text style={styles.cell}>{Number(p.amount).toFixed(2)}</Text></View>)}
      <View style={styles.total}><Text>Total Session Fees: INR {fees.toFixed(2)}</Text><Text>Total Paid: INR {paid.toFixed(2)}</Text><Text>Balance Due: INR {balance.balanceDue.toFixed(2)}</Text>{balance.advanceCredit > 0 ? <Text>Advance Credit: INR {balance.advanceCredit.toFixed(2)}</Text> : null}</View>
      <Text style={styles.footer}>This is a computer-generated patient statement from {clinic.name}.</Text>
    </Page>
  </Document>;
}
