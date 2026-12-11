import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { clinic } from "@/lib/clinic";
import { calculateAccountLedger } from "@/lib/billing";

type Patient = { patient_code: string | null; full_name: string; phone: string | null; address: string | null; diagnosis: string | null };
type Visit = { visit_date: string; session_number: number | null; attendance_status: string; treatment: string | null; fee: number | string | null; package_id?: number | null };
type Payment = { payment_date: string | null; amount: number | string; payment_method: string | null; payment_category?: string | null; visit_id?: number | null; package_id?: number | null; home_visit_id?: number | null };
type Package = { package_name: string; package_amount: number | string | null; start_date: string | null };
type HomeVisit = { visit_date: string; status: string; treatment: string | null; fee: number | string | null };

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

export function PatientBill({ patient, visits, payments, packages = [], homeVisits = [], period }: { patient: Patient; visits: Visit[]; payments: Payment[]; packages?: Package[]; homeVisits?: HomeVisit[]; period?: string }) {
  const opdFees = visits.filter(v => !v.package_id).reduce((sum, item) => sum + Number(item.fee ?? 0), 0);
  const packageFees = packages.reduce((sum, item) => sum + Number(item.package_amount ?? 0), 0);
  const homeVisitFees = homeVisits.filter(v => v.status === "Completed").reduce((sum, item) => sum + Number(item.fee ?? 0), 0);
  const paid = payments.reduce((sum, item) => sum + Number(item.amount ?? 0), 0);
  const ledger = calculateAccountLedger({ opdFees, packageFees, homeVisitFees, allocatedPayments: 0, unallocatedPayments: paid });
  return <Document title={`Patient Bill - ${patient.full_name}`}>
    <Page size="A4" style={styles.page}>
      <Text style={styles.clinic}>{clinic.name}</Text>
      <Text style={styles.address}>{clinic.address}</Text>
      <Text style={styles.doctor}>{clinic.physiotherapist} | {clinic.registrationAuthority} | Reg. No. {clinic.registrationNumber}</Text>
      <Text style={styles.title}>COMPLETE PATIENT ACCOUNT STATEMENT</Text>
      {period ? <Text style={styles.period}>Period: {period}</Text> : null}
      <Text>Patient: {patient.full_name} ({patient.patient_code ?? "—"})</Text>
      <Text>Mobile: {patient.phone ?? "—"}    Diagnosis: {patient.diagnosis ?? "—"}</Text>
      <Text>Address: {patient.address ?? "—"}</Text>
      <Text style={styles.section}>OPD Session Details</Text>
      <View style={[styles.row, styles.head]}><Text style={styles.cell}>Date</Text><Text style={styles.cell}>Session</Text><Text style={styles.cell}>Status</Text><Text style={styles.cell}>Treatment</Text><Text style={styles.cell}>Fee (INR)</Text></View>
      {visits.map((v, i) => <View key={i} style={styles.row}><Text style={styles.cell}>{v.visit_date}</Text><Text style={styles.cell}>{v.session_number ?? "—"}</Text><Text style={styles.cell}>{v.attendance_status}</Text><Text style={styles.cell}>{v.treatment ?? "—"}</Text><Text style={styles.cell}>{Number(v.fee ?? 0).toFixed(2)}</Text></View>)}
      <Text style={styles.section}>Package Details</Text>
      {packages.length ? packages.map((p, i) => <View key={i} style={styles.row}><Text style={styles.cell}>{p.start_date ?? "—"}</Text><Text style={styles.cell}>{p.package_name}</Text><Text style={styles.cell}>Package charge</Text><Text style={styles.cell}>INR {Number(p.package_amount ?? 0).toFixed(2)}</Text></View>) : <Text>No package records.</Text>}
      <Text style={styles.section}>Home Visit Details</Text>
      {homeVisits.length ? homeVisits.map((v, i) => <View key={i} style={styles.row}><Text style={styles.cell}>{v.visit_date}</Text><Text style={styles.cell}>{v.status}</Text><Text style={styles.cell}>{v.treatment ?? "—"}</Text><Text style={styles.cell}>INR {Number(v.fee ?? 0).toFixed(2)}</Text></View>) : <Text>No home visit records.</Text>}
      <Text style={styles.section}>Payment History</Text>
      <View style={[styles.row, styles.head]}><Text style={styles.cell}>Date</Text><Text style={styles.cell}>Category</Text><Text style={styles.cell}>Method</Text><Text style={styles.cell}>Amount (INR)</Text></View>
      {payments.map((p, i) => <View key={i} style={styles.row}><Text style={styles.cell}>{p.payment_date ? new Date(p.payment_date).toLocaleDateString("en-IN",{timeZone:"Asia/Kolkata"}) : "—"}</Text><Text style={styles.cell}>{p.payment_category === "home_visit" ? "Home Visit" : p.package_id != null ? "Package" : p.visit_id != null ? "OPD Session" : "Clinic / Advance"}</Text><Text style={styles.cell}>{p.payment_method ?? "—"}</Text><Text style={styles.cell}>{Number(p.amount).toFixed(2)}</Text></View>)}
      <View style={styles.total}><Text>OPD Fees: INR {ledger.opdFees.toFixed(2)}</Text><Text>Package Charges: INR {ledger.packageFees.toFixed(2)}</Text><Text>Completed Home Visit Charges: INR {ledger.homeVisitFees.toFixed(2)}</Text><Text>Total Charges: INR {ledger.totalCharges.toFixed(2)}</Text><Text>Total Payments Received: INR {ledger.totalPaid.toFixed(2)}</Text><Text>Balance Due: INR {ledger.balanceDue.toFixed(2)}</Text>{ledger.advanceCredit > 0 ? <Text>Advance Credit: INR {ledger.advanceCredit.toFixed(2)}</Text> : null}</View>
      <Text style={styles.footer}>This is a computer-generated patient statement from {clinic.name}.</Text>
    </Page>
  </Document>;
}
