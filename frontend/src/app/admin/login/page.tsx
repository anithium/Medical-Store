import Link from "next/link";
import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  return <main className="grid min-h-screen place-items-center bg-[#edf5ef] px-5 py-12">
    <section className="w-full max-w-md rounded-[28px] border border-[#deebe1] bg-white p-8 shadow-[0_24px_70px_rgba(31,83,56,.10)]">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#648074]"><ArrowLeft size={16}/> Back to public website</Link>
      <div className="mt-8 grid size-14 place-items-center rounded-2xl bg-[#e8f5ec] text-[#16835d]"><LockKeyhole size={25}/></div>
      <p className="mt-7 text-xs font-bold uppercase tracking-[.16em] text-[#16835d]">Pharmacy workspace</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#183b30]">Welcome back.</h1>
      <p className="mt-3 text-sm leading-6 text-[#73877c]">Sign in to manage pharmacy details and publish the latest stock information.</p>
      <form className="mt-8 space-y-4">
        <label className="block text-sm font-semibold text-[#365448]">Email address<input type="email" placeholder="you@pharmacy.in" className="mt-2 w-full rounded-xl border border-[#dce8df] bg-[#fbfdfb] px-4 py-3 outline-none focus:border-[#16835d]" /></label>
        <label className="block text-sm font-semibold text-[#365448]">Password<input type="password" placeholder="Enter your password" className="mt-2 w-full rounded-xl border border-[#dce8df] bg-[#fbfdfb] px-4 py-3 outline-none focus:border-[#16835d]" /></label>
        <button type="button" disabled className="w-full rounded-xl bg-[#16835d] px-4 py-3.5 text-sm font-bold text-white opacity-60">Authentication setup pending</button>
      </form>
      <div className="mt-6 flex gap-3 rounded-xl bg-[#f4f8f5] p-4 text-xs leading-5 text-[#73877c]"><ShieldCheck size={18} className="shrink-0 text-[#16835d]"/> Demo scaffold only. Admin authentication will be connected to the secure API before production use.</div>
    </section>
  </main>;
}
