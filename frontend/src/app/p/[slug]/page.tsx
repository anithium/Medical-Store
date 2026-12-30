import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, MapPin, Phone, Search, ShieldCheck, Stethoscope, FileBadge, UserRound } from "lucide-react";

type Pharmacy = { legalName: string; logoUrl?: string; licenceHolderName: string; premisesAddress: string; phone?: string; email?: string; mapUrl?: string };
type Licence = { licenceType: string; licenceNumber: string; licenceHolderName: string; licensedAddress: string; validUntil?: string };
type Pharmacist = { name: string; registrationNumber: string; photoUrl?: string; qualification?: string };
async function getPublicData<T>(slug: string, resource: string): Promise<T | null> {
  const base = process.env.API_BASE_URL;
  if (!base) return null;
  try {
    const response = await fetch(`${base}/api/v1/public/${encodeURIComponent(slug)}/${resource}`, { cache: "no-store" });
    if (!response.ok) return null;
    const payload = await response.json() as { data: T };
    return payload.data;
  } catch { return null; }
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pharmacy = await getPublicData<Pharmacy>(slug, "pharmacy");
  return { title: pharmacy ? `${pharmacy.legalName} | Pharmacy information` : "Pharmacy website", robots: { index: Boolean(pharmacy), follow: Boolean(pharmacy) } };
}
export default async function TenantPharmacyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [pharmacy, licences, pharmacists] = await Promise.all([
    getPublicData<Pharmacy>(slug, "pharmacy"),
    getPublicData<Licence[]>(slug, "licences"),
    getPublicData<Pharmacist[]>(slug, "pharmacists")
  ]);
  if (!pharmacy) notFound();
  return <main className="min-h-screen bg-[#f6faf7]">
    <header className="border-b border-[#e3ece7] bg-white"><div className="container flex h-20 items-center justify-between"><Link href={`/p/${slug}`} className="flex items-center gap-3 text-lg font-bold text-[#183b30]">{pharmacy.logoUrl ? <img src={pharmacy.logoUrl} alt="" className="size-10 rounded-xl object-contain"/> : <img src="/demo-pharmacy-logo.svg" alt="" className="size-10 rounded-xl"/>}{pharmacy.legalName}</Link><Link href={`/p/${slug}/medicines`} className="rounded-full bg-[#16835d] px-5 py-3 text-sm font-bold text-white">Medicine directory</Link></div></header>
    <section className="bg-[#eaf5ee] py-16"><div className="container"><span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#287451]"><BadgeCheck size={14}/> Public pharmacy disclosure</span><h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-[#173d32] sm:text-5xl">{pharmacy.legalName}</h1><p className="mt-5 max-w-2xl text-base leading-8 text-[#60776c]">Pharmacy premises, drug licence and appointed pharmacist information, together with the latest published medicine availability.</p><div className="mt-8 flex flex-wrap gap-3"><Link href={`/p/${slug}/medicines`} className="rounded-full bg-[#16835d] px-6 py-3 text-sm font-bold text-white">Search medicines</Link>{pharmacy.phone && <a href={`tel:${pharmacy.phone}`} className="rounded-full border border-[#c9ded0] bg-white px-6 py-3 text-sm font-bold text-[#244c3d]">Call pharmacy</a>}</div></div></section>
    <section className="container grid gap-5 py-12 md:grid-cols-2">
      <article className="rounded-2xl border border-[#e3ece7] bg-white p-7"><div className="flex items-center gap-3 text-[#16835d]"><MapPin size={20}/><h2 className="font-bold text-[#183b30]">Licensed premises</h2></div><p className="mt-4 text-sm leading-7 text-[#65796e]">{pharmacy.premisesAddress}</p><p className="mt-5 text-xs text-[#82948b]">Licence holder: {pharmacy.licenceHolderName}</p>{pharmacy.phone && <p className="mt-2 text-xs text-[#82948b]">Phone: {pharmacy.phone}</p>}{pharmacy.email && <p className="mt-2 text-xs text-[#82948b]">Email: {pharmacy.email}</p>}{pharmacy.mapUrl && <a href={pharmacy.mapUrl} target="_blank" rel="noreferrer" className="mt-5 inline-flex text-sm font-bold text-[#16835d]">Get directions ↗</a>}</article>
      <article className="rounded-2xl border border-[#e3ece7] bg-white p-7"><div className="flex items-center gap-3 text-[#16835d]"><FileBadge size={20}/><h2 className="font-bold text-[#183b30]">Drug licences</h2></div>{licences?.length ? <div className="mt-5 space-y-4">{licences.map((licence, index) => <div key={`${licence.licenceNumber}-${index}`} className="border-t border-[#edf2ee] pt-4"><p className="text-xs font-bold uppercase tracking-wide text-[#16835d]">{licence.licenceType}</p><p className="mt-1 font-semibold text-[#183b30]">{licence.licenceNumber}</p><p className="mt-1 text-xs leading-5 text-[#71847a]">Holder: {licence.licenceHolderName}</p>{licence.validUntil && <p className="mt-1 text-xs text-[#71847a]">Valid until: {new Date(licence.validUntil).toLocaleDateString("en-IN")}</p>}</div>)}</div> : <p className="mt-4 text-sm text-[#82948b]">No verified licence details have been published.</p>}</article>
    </section>
    <section className="container pb-12"><article className="rounded-2xl border border-[#e3ece7] bg-white p-7"><div className="flex items-center gap-3 text-[#16835d]"><Stethoscope size={20}/><h2 className="font-bold text-[#183b30]">Appointed pharmacist</h2></div>{pharmacists?.length ? <div className="mt-5 grid gap-5 sm:grid-cols-2">{pharmacists.map((person, index) => <div key={`${person.registrationNumber}-${index}`} className="flex items-center gap-4 rounded-xl bg-[#f6faf7] p-4">{person.photoUrl ? <img src={person.photoUrl} alt={person.name} className="size-16 rounded-full object-cover"/> : <span className="grid size-16 place-items-center rounded-full bg-[#e4f2e9] text-[#16835d]"><UserRound size={26}/></span>}<div><p className="font-bold text-[#183b30]">{person.name}</p><p className="mt-1 text-xs text-[#71847a]">Registration: {person.registrationNumber}</p>{person.qualification && <p className="mt-1 text-xs text-[#71847a]">{person.qualification}</p>}</div></div>)}</div> : <p className="mt-4 text-sm text-[#82948b]">No appointed pharmacist details have been published.</p>}</article></section>
    <section className="container pb-16"><div className="rounded-2xl bg-[#173d32] p-8 text-white"><div className="flex items-center gap-3"><Search size={21}/><h2 className="text-xl font-semibold">Looking for a medicine?</h2></div><p className="mt-2 text-sm text-white/65">Check the latest published stock list before visiting.</p><Link href={`/p/${slug}/medicines`} className="mt-5 inline-block rounded-full bg-white px-5 py-3 text-sm font-bold text-[#173d32]">Browse medicines</Link></div></section>
    <footer className="border-t border-[#e3ece7] bg-white py-6 text-xs text-[#82948b]"><div className="container flex flex-wrap justify-between gap-3"><span>{pharmacy.legalName}</span><span>Public information · Stock may change</span></div></footer>
  </main>;
}
