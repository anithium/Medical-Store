import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";

export default function NotFound() {
  return <main className="grid min-h-screen place-items-center bg-[#f6faf7] px-5 py-16 text-[#183b30]"><section className="w-full max-w-lg rounded-3xl border border-[#e3ece7] bg-white p-8 text-center shadow-[0_20px_60px_rgba(31,83,56,.08)]"><span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#eaf6ee] text-[#16835d]"><SearchX size={25}/></span><p className="mt-6 text-xs font-extrabold uppercase tracking-[.16em] text-[#16835d]">404 · Page not found</p><h1 className="mt-3 text-2xl font-semibold">This pharmacy page is unavailable.</h1><p className="mt-3 text-sm leading-7 text-[#71847a]">The pharmacy website may not be published, or the address may have changed. Check the URL or contact the pharmacy directly.</p><Link href="/" className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#16835d] px-5 py-3 text-sm font-bold text-white"><ArrowLeft size={15}/> Back to website</Link></section></main>;
}
