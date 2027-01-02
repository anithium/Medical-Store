import Link from "next/link";
import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";
import { AdminLoginForm } from "./AdminLoginForm";

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ slug?: string }> }) {
  const { slug } = await searchParams;
  return <main className="grid min-h-screen place-items-center bg-[#edf5ef] px-5 py-12">
    <section className="w-full max-w-md rounded-[28px] border border-[#deebe1] bg-white p-8 shadow-[0_24px_70px_rgba(31,83,56,.10)]">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#648074]"><ArrowLeft size={16}/> Back to public website</Link>
      <div className="mt-8 flex items-center gap-3"><img src="/anithium-logo.svg" alt="ANITHIUM" className="size-14 object-contain"/><div><p className="text-xs font-extrabold tracking-[.08em] text-[#183b30]">ANITHIUM</p><p className="text-[10px] font-bold tracking-[.1em] text-[#82948b]">MEDICAL STORE</p></div></div>
      <p className="mt-7 text-xs font-bold uppercase tracking-[.16em] text-[#16835d]">Secure pharmacy workspace</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#183b30]">Welcome back.</h1>
      <p className="mt-3 text-sm leading-6 text-[#73877c]">Sign in to manage pharmacy details and publish the latest stock information.</p>
      <AdminLoginForm defaultSlug={slug}/>
      <div className="mt-6 flex gap-3 rounded-xl bg-[#f4f8f5] p-4 text-xs leading-5 text-[#73877c]"><ShieldCheck size={18} className="shrink-0 text-[#16835d]"/> Each pharmacy has its own secure workspace. Your site ID is provided during onboarding.</div>
    </section>
  </main>;
}
