import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, MapPin, Phone, Search, ShieldCheck, Stethoscope } from "lucide-react";

type PharmacyResponse = {
  data: { legalName: string; licenceHolderName: string; premisesAddress: string; phone?: string; email?: string; mapUrl?: string };
};

async function getPharmacy(slug: string): Promise<PharmacyResponse["data"] | null> {
  const base = process.env.API_BASE_URL;
  if (!base) return null;
  try {
    const response = await fetch(`${base}/api/v1/public/${encodeURIComponent(slug)}/pharmacy`, { cache: "no-store" });
    if (!response.ok) return null;
    const payload = await response.json() as PharmacyResponse;
    return payload.data;
  } catch { return null; }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pharmacy = await getPharmacy(slug);
  return { title: pharmacy ? `${pharmacy.legalName} | Pharmacy information` : "Pharmacy website", robots: { index: Boolean(pharmacy), follow: Boolean(pharmacy) } };
}

export default async function TenantPharmacyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pharmacy = await getPharmacy(slug);
  if (!pharmacy) notFound();

  return <main className="min-h-screen bg-[#f6faf7]">
    <header className="border-b border-[#e3ece7] bg-white"><div className="container flex h-20 items-center justify-between"><Link href={`/p/${slug}`} className="text-lg font-bold text-[#183b30]">{pharmacy.legalName}</Link><Link href={`/p/${slug}/medicines`} className="rounded-full bg-[#16835d] px-5 py-3 text-sm font-bold text-white">Medicine directory</Link></div></header>
    <section className="bg-[#eaf5ee] py-16"><div className="container"><span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#287451]"><BadgeCheck size={14}/> Pharmacy information</span><h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-[#173d32] sm:text-5xl">{pharmacy.legalName}</h1><p className="mt-5 max-w-2xl text-base leading-8 text-[#60776c]">Public pharmacy information, licensed premises details and published medicine availability.</p><div className="mt-8 flex flex-wrap gap-3"><Link href={`/p/${slug}/medicines`} className="rounded-full bg-[#16835d] px-6 py-3 text-sm font-bold text-white">Search medicines</Link>{pharmacy.phone && <a href={`tel:${pharmacy.phone}`} className="rounded-full border border-[#c9ded0] bg-white px-6 py-3 text-sm font-bold text-[#244c3d]">Call pharmacy</a>}</div></div></section>
    <section className="container grid gap-5 py-12 md:grid-cols-2">
      <article className="rounded-2xl border border-[#e3ece7] bg-white p-7"><div className="flex items-center gap-3 text-[#16835d]"><MapPin size={20}/><h2 className="font-bold text-[#183b30]">Licensed premises</h2></div><p className="mt-4 text-sm leading-7 text-[#65796e]">{pharmacy.premisesAddress}</p><p className="mt-5 text-xs text-[#82948b]">Licence holder: {pharmacy.licenceHolderName}</p>{pharmacy.mapUrl && <a href={pharmacy.mapUrl} target="_blank" rel="noreferrer" className="mt-5 inline-flex text-sm font-bold text-[#16835d]">Get directions ↗</a>}</article>
      <article className="rounded-2xl border border-[#e3ece7] bg-white p-7"><div className="flex items-center gap-3 text-[#16835d]"><ShieldCheck size={20}/><h2 className="font-bold text-[#183b30]">Pharmacy information</h2></div><p className="mt-4 text-sm leading-7 text-[#65796e]">Licence and appointed pharmacist disclosures are published from verified pharmacy records.</p><div className="mt-5 flex items-center gap-2 text-xs text-[#82948b]"><Stethoscope size={15}/> Pharmacist details</div><p className="mt-2 text-sm text-[#65796e]">See the public pharmacist and registration information in the pharmacy's verified records.</p></article>
    </section>
    <section className="container pb-16"><div className="rounded-2xl bg-[#173d32] p-8 text-white"><div className="flex items-center gap-3"><Search size={21}/><h2 className="text-xl font-semibold">Looking for a medicine?</h2></div><p className="mt-2 text-sm text-white/65">Check the latest published stock list before visiting.</p><Link href={`/p/${slug}/medicines`} className="mt-5 inline-block rounded-full bg-white px-5 py-3 text-sm font-bold text-[#173d32]">Browse medicines</Link></div></section>
    <footer className="border-t border-[#e3ece7] bg-white py-6 text-xs text-[#82948b]"><div className="container flex flex-wrap justify-between gap-3"><span>{pharmacy.legalName}</span><span>Public information · Stock may change</span></div></footer>
  </main>;
}
