import Link from "next/link";
import { ArrowLeft, Boxes, ClipboardCheck, FileText, Users, AlertCircle, CalendarClock } from "lucide-react";

const cards = [
  { label: "Medicine catalogue", value: "—", note: "Connect inventory to view count", icon: Boxes },
  { label: "Published stock", value: "Not published", note: "No live stock snapshot yet", icon: ClipboardCheck },
  { label: "Pharmacy records", value: "Setup needed", note: "Add licences and pharmacist", icon: FileText },
  { label: "Team members", value: "—", note: "User management not connected", icon: Users },
];

export default function AdminDashboardPreview() {
  return <main className="min-h-screen bg-[#f4f8f5]">
    <header className="border-b border-[#e1ebe4] bg-white"><div className="container flex h-16 items-center justify-between"><Link href="/" className="text-sm font-bold text-[#244c3d]">Aarogya Pharmacy · Admin</Link><Link href="/" className="text-xs font-semibold text-[#16835d]">View public site ↗</Link></div></header>
    <div className="container py-10">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#71847a]"><ArrowLeft size={15}/> Public website</Link>
      <div className="mt-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.15em] text-[#16835d]">Store workspace</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#183b30]">Dashboard overview</h1><p className="mt-2 text-sm text-[#71847a]">A preview of the pharmacy administration workspace.</p></div><span className="rounded-full bg-[#fff5dc] px-3 py-2 text-xs font-bold text-[#8c7137]">Preview · Not connected</span></div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map((card) => <article key={card.label} className="rounded-2xl border border-[#e3ece7] bg-white p-5"><div className="flex items-center justify-between"><span className="text-xs font-semibold text-[#71847a]">{card.label}</span><card.icon size={18} className="text-[#16835d]"/></div><p className="mt-5 text-2xl font-bold text-[#183b30]">{card.value}</p><p className="mt-1 text-xs text-[#87958d]">{card.note}</p></article>)}</div>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#e3ece7] bg-white p-6"><h2 className="font-bold text-[#244c3d]">Weekly stock publication</h2><p className="mt-2 text-sm leading-6 text-[#71847a]">Review medicine records, validate the weekly stock list and publish a dated snapshot for the public website.</p><div className="mt-5 flex items-center gap-3 rounded-xl bg-[#f5f9f6] p-4 text-xs text-[#71847a]"><CalendarClock size={18} className="text-[#16835d]"/> No publication has been created in this demo.</div></section>
        <section className="rounded-2xl border border-[#f0e5c9] bg-[#fffaf0] p-6"><div className="flex items-center gap-2 font-bold text-[#775f2e]"><AlertCircle size={18}/> Setup checklist</div><ul className="mt-4 space-y-3 text-sm text-[#806d46]">{["Enter the pharmacy's exact licensed name and address","Add and verify drug licence records","Add the appointed pharmacist and registration number","Import and review the medicine catalogue","Confirm the required stock format with the district Drug Inspector"].map((x) => <li key={x} className="flex gap-2"><span>•</span>{x}</li>)}</ul></section>
      </div>
      <p className="mt-6 text-xs leading-6 text-[#87958d]">This dashboard is a UI preview, not a secure authenticated admin application. Do not enter real pharmacy or personal information until authentication and tenant permissions are implemented.</p>
    </div>
  </main>;
}
