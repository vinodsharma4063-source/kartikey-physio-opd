import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { navigation } from "@/lib/clinic";

const descriptions: Record<string, string> = {
  patients: "नए Patient का पंजीकरण, Patient की जानकारी, खोज और Treatment इतिहास।",
  opd: "रोज़ाना Attendance, Date के अनुसार Session, Treatment और Session Fee।",
  billing: "एक Session, Date-से-Date और पूरा Patient बिल PDF।",
  payments: "Payment एंट्री, Payment History और Balance Due बैलेंस।",
  "home-visits": "Home Visits शेड्यूल, Fee और अलग आय रिकॉर्ड।",
  appointments: "Patientों की Appointments और फॉलो-अप।",
  exercises: "Hindi exercise content organized by diagnosis and rehabilitation phase.",
  reports: "मासिक Clinic आय, Home Visits आय और Total Collection।",
  settings: "Clinic प्रोफाइल, स्टाफ और ऐप सेटिंग्स।"
};

type Props = { params: Promise<{ module: string }> };

export default async function ModulePage({ params }: Props) {
  await requireUser();
  const { module } = await params;
  const item = navigation.find((entry) => entry.href === "/" + module);
  if (!item || module === "dashboard") notFound();

  return <main className="min-h-screen p-5 sm:p-8">
    <div className="mx-auto max-w-5xl">
      <Link href="/dashboard" className="text-sm font-semibold text-blue-700">← Back to Dashboard</Link>
      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold text-teal-700">Kartikey Clinic Management</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{item.label}</h1>
        <p className="mt-3 max-w-2xl leading-7 text-slate-600">{descriptions[module]}</p>
        <div className="mt-7 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <h2 className="font-semibold text-amber-950">Module Under Development</h2>
          <p className="mt-2 text-sm leading-6 text-amber-900">मौजूदा Supabase database अभी उपलब्ध नहीं है। Patientों का डेटा सुरक्षित रखने के लिए इस मॉड्यूल में अभी कोई रिकॉर्ड पढ़ने या लिखने की अनुमति नहीं दी गई है। Database schema और RLS सत्यापन के बाद ही इसे सक्रिय किया जाएगा।</p>
        </div>
      </section>
    </div>
  </main>;
}
