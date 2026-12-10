import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { navigation } from "@/lib/clinic";

const descriptions: Record<string, string> = {
  patients: "नए मरीज का पंजीकरण, मरीज की जानकारी, खोज और उपचार इतिहास।",
  opd: "रोज़ाना उपस्थिति, तारीख के अनुसार सेशन, उपचार और सेशन फीस।",
  billing: "एक सेशन, तारीख-से-तारीख और पूरा मरीज बिल PDF।",
  payments: "भुगतान एंट्री, भुगतान इतिहास और बाकी बैलेंस।",
  "home-visits": "होम विजिट शेड्यूल, फीस और अलग आय रिकॉर्ड।",
  appointments: "मरीजों की अपॉइंटमेंट और फॉलो-अप।",
  exercises: "बीमारी और रिहैबिलिटेशन चरण के अनुसार हिंदी व्यायाम सामग्री।",
  reports: "मासिक क्लिनिक आय, होम विजिट आय और कुल कलेक्शन।",
  settings: "क्लिनिक प्रोफाइल, स्टाफ और ऐप सेटिंग्स।"
};

type Props = { params: Promise<{ module: string }> };

export default async function ModulePage({ params }: Props) {
  await requireUser();
  const { module } = await params;
  const item = navigation.find((entry) => entry.href === "/" + module);
  if (!item || module === "dashboard") notFound();

  return <main className="min-h-screen p-5 sm:p-8">
    <div className="mx-auto max-w-5xl">
      <Link href="/dashboard" className="text-sm font-semibold text-blue-700">← डैशबोर्ड पर वापस</Link>
      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold text-teal-700">Kartikey Clinic Management</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{item.labelHi}</h1>
        <p className="mt-3 max-w-2xl leading-7 text-slate-600">{descriptions[module]}</p>
        <div className="mt-7 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <h2 className="font-semibold text-amber-950">मॉड्यूल निर्माणाधीन</h2>
          <p className="mt-2 text-sm leading-6 text-amber-900">मौजूदा Supabase database अभी उपलब्ध नहीं है। मरीजों का डेटा सुरक्षित रखने के लिए इस मॉड्यूल में अभी कोई रिकॉर्ड पढ़ने या लिखने की अनुमति नहीं दी गई है। Database schema और RLS सत्यापन के बाद ही इसे सक्रिय किया जाएगा।</p>
        </div>
      </section>
    </div>
  </main>;
}
