import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Pill } from "lucide-react";

type MedicineItem = { name: string; brandName?: string; genericName?: string; manufacturer?: string; strength?: string; dosageForm?: string; availability: string; priceToRetailer?: number; priceToConsumer?: number };
type Result = { data: { publishedAt: string | null; pharmacyType: "retail" | "hospital_inpatient"; items: MedicineItem[] } };

async function getStock(slug: string): Promise<Result["data"] | null> {
  const base = process.env.API_BASE_URL;
  if (!base) return null;
  try {
    const response = await fetch(`${base}/api/v1/public/${encodeURIComponent(slug)}/medicines`, { cache: "no-store" });
    if (!response.ok) return null;
    const result = await response.json() as Result;
    return result.data;
  } catch { return null; }
}

export default async function TenantMedicinePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const stock = await getStock(slug);
  if (!stock) notFound();
  const isHospital = stock.pharmacyType === "hospital_inpatient";
  const isStale = stock.publishedAt ? Date.now() - new Date(stock.publishedAt).getTime() > 7 * 24 * 60 * 60 * 1000 : false;
  return <main className="min-h-screen bg-[#f6faf7] py-10"><div className="container">
    <Link href={`/p/${slug}`} className="inline-flex items-center gap-2 text-sm font-semibold text-[#648074]"><ArrowLeft size={16}/> Pharmacy home</Link>
    <div className="mt-10"><p className="text-xs font-bold uppercase tracking-[.15em] text-[#16835d]">Published stock</p><h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#183b30]">Medicine availability</h1><p className="mt-3 text-sm text-[#71847a]">Last published: {stock.publishedAt ? new Date(stock.publishedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) : "No publication yet"}</p></div>
    {isStale && <div role="status" className="mt-5 rounded-xl border border-[#ead9aa] bg-[#fff8e7] px-4 py-3 text-sm text-[#80682f]">This stock list was last published more than seven days ago. Please contact the pharmacy to confirm current availability.</div>}
    {isHospital && <div className="mt-5 rounded-xl border border-[#d8e8dc] bg-white p-4"><p className="text-sm font-bold text-[#183b30]">Hospital pharmacy price disclosure</p><p className="mt-1 text-xs leading-5 text-[#71847a]">PTR is the pharmacy's purchase price from the supplier. PTC is the price charged to the patient. Prices shown are from the latest published snapshot.</p></div>}
    <div className="mt-8 space-y-3">{stock.items.map((item, index) => <article key={`${item.name}-${index}`} className="rounded-2xl border border-[#e3ece7] bg-white p-4"><div className="flex flex-wrap items-center gap-4"><span className="grid size-11 place-items-center rounded-xl bg-[#eaf6ee] text-[#16835d]"><Pill size={20}/></span><div className="min-w-0 flex-1"><h2 className="font-bold text-[#183b30]">{item.name}</h2><p className="mt-1 text-xs text-[#82948b]">{[item.brandName, item.genericName, item.manufacturer, item.strength, item.dosageForm].filter(Boolean).join(" · ")}</p></div><span className="rounded-full bg-[#f1f6f2] px-3 py-1.5 text-xs font-semibold text-[#4d6b5b]">{item.availability.replaceAll("_", " ")}</span></div>
      {isHospital && <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#edf2ee] pt-3 text-sm"><div><p className="text-[11px] text-[#82948b]">PTR · Purchase price</p><p className="mt-1 font-bold text-[#183b30]">{item.priceToRetailer == null ? "Not published" : `₹${item.priceToRetailer.toFixed(2)}`}</p></div><div><p className="text-[11px] text-[#82948b]">PTC · Patient price</p><p className="mt-1 font-bold text-[#183b30]">{item.priceToConsumer == null ? "Not published" : `₹${item.priceToConsumer.toFixed(2)}`}</p></div></div>}
    </article>)}
    {stock.items.length === 0 && <div className="rounded-2xl border border-dashed border-[#dce8df] bg-white p-10 text-center text-sm text-[#82948b]">No stock publication is available yet.</div>}</div>
    <p className="mt-6 text-xs leading-6 text-[#87958d]">Availability reflects the latest published snapshot and may change. Please confirm with the pharmacy before visiting. Stock quantities are not shown publicly in this template; confirm the prescribed stock format with your district Drug Inspector.</p>
  </div></main>;
}
