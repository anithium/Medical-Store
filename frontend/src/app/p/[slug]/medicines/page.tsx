import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarClock, ShieldCheck } from "lucide-react";
import { PublicMedicineSearch, type PublicMedicine } from "./PublicMedicineSearch";

type StockData = { publishedAt: string | null; version: number | null; isDemo?: boolean; pharmacyType: "retail" | "hospital_inpatient"; items: PublicMedicine[] };
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const base = process.env.API_BASE_URL;
  if (!base) return { title: "Medicine availability", robots: { index: false, follow: false } };
  try {
    const response = await fetch(`${base}/api/v1/public/${encodeURIComponent(slug)}/pharmacy`, { cache: "no-store" });
    if (!response.ok) return { title: "Medicine availability", robots: { index: false, follow: false } };
    const result = await response.json();
    const pharmacy = result.data as { legalName?: string; isDemo?: boolean };
    return { title: `Medicine availability | ${pharmacy.legalName ?? "Pharmacy"}`, description: `Latest published medicine and medical-device availability from ${pharmacy.legalName ?? "this pharmacy"}.`, robots: { index: !pharmacy.isDemo, follow: !pharmacy.isDemo } };
  } catch { return { title: "Medicine availability", robots: { index: false, follow: false } }; }
}

async function getStock(slug: string): Promise<StockData | null> {
  const base = process.env.API_BASE_URL;
  if (!base) return null;
  try {
    const response = await fetch(`${base}/api/v1/public/${encodeURIComponent(slug)}/medicines`, { cache: "no-store" });
    if (!response.ok) return null;
    const result = await response.json() as { data: StockData };
    return result.data;
  } catch { return null; }
}

export default async function TenantMedicinePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const stock = await getStock(slug);
  if (!stock) notFound();
  const stale = !stock.publishedAt || Date.now() - new Date(stock.publishedAt).getTime() > 7 * 24 * 60 * 60 * 1000;
  return <main className="min-h-screen bg-[#f6faf7] text-[#183b30]">
    <header className="border-b border-[#e3ece7] bg-white"><div className="container flex h-16 items-center justify-between gap-4"><Link href={`/p/${slug}`} className="inline-flex items-center gap-2 text-sm font-semibold text-[#60776c]"><ArrowLeft size={16}/> Pharmacy information</Link><span className="inline-flex items-center gap-2 text-xs font-bold text-[#16835d]"><ShieldCheck size={15}/> Public stock list</span></div></header>
    <section className="bg-[#eaf5ee] py-12 sm:py-16"><div className="container"><p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#16835d]">Medicine directory</p><h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">Published medicine availability</h1><p className="mt-4 max-w-2xl text-sm leading-7 text-[#60776c]">Search the latest reviewed stock publication. Availability can change during the day, so contact the pharmacy before travelling.</p><div className="mt-7 flex flex-wrap gap-3 text-xs font-semibold text-[#557466]"><span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2"><CalendarClock size={14}/> {stock.publishedAt ? `Stock as of ${new Date(stock.publishedAt).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kolkata"})} IST` : "No stock publication yet"}</span>{stock.version && <span className="rounded-full bg-white px-4 py-2">Publication v{stock.version}</span>}</div></div></section>
    <section className="container py-10">
      {stock.isDemo && <div role="status" className="mb-6 rounded-2xl border border-[#ead9aa] bg-[#fff8e7] p-4 text-sm font-semibold text-[#80682f]">LOCAL SAMPLE DATA — fictional medicine catalogue and availability for development only. Replace and review all records before client publication.</div>}
      {stale && <div role="status" className="mb-6 rounded-2xl border border-[#ead9aa] bg-[#fff8e7] p-4 text-sm leading-6 text-[#80682f]">{stock.publishedAt ? "This stock list is more than seven days old. Please contact the pharmacy to confirm current availability." : "The pharmacy has not published a stock list yet. Please contact the pharmacy directly for availability."}</div>}
      {stock.pharmacyType==="hospital_inpatient" && <div className="mb-6 rounded-2xl border border-[#d8e8dc] bg-white p-4"><p className="text-sm font-bold text-[#183b30]">Hospital / in-patient pharmacy price disclosure</p><p className="mt-1 text-xs leading-5 text-[#71847a]">PTR is the pharmacy's purchase price from the supplier. PTC is the price charged to the patient. These values are shown from the published snapshot.</p></div>}
      <PublicMedicineSearch items={stock.items} hospitalMode={stock.pharmacyType==="hospital_inpatient"}/>
      <p className="mt-8 text-xs leading-6 text-[#87958d]">This page shows a dated publication, not live billing inventory. No medicine can be ordered or purchased through this website. Confirm the product, strength, prescription requirements and current availability with the pharmacy.</p>
    </section>
    <footer className="border-t border-[#e3ece7] bg-white py-6 text-xs text-[#82948b]"><div className="container flex flex-wrap justify-between gap-3"><Link href={`/p/${slug}`} className="font-semibold text-[#16835d]">Back to pharmacy profile</Link><span>Public information · Not an online pharmacy</span></div></footer>
  </main>;
}
