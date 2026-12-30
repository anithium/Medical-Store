"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return <main className="grid min-h-screen place-items-center bg-[#f6faf7] px-5 py-16 text-[#183b30]"><section className="w-full max-w-lg rounded-3xl border border-[#e3ece7] bg-white p-8 text-center"><span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#fff4e6] text-[#a8752b]"><AlertTriangle size={25}/></span><h1 className="mt-6 text-2xl font-semibold">Something went wrong.</h1><p className="mt-3 text-sm leading-7 text-[#71847a]">The page could not be loaded. Please retry, or return to the pharmacy website.</p>{error.digest && <p className="mt-3 text-[10px] text-[#9aa9a0]">Reference: {error.digest}</p>}<div className="mt-7 flex justify-center gap-2"><button onClick={()=>reset()} className="inline-flex items-center gap-2 rounded-full bg-[#16835d] px-5 py-3 text-sm font-bold text-white"><RefreshCw size={15}/> Try again</button><Link href="/" className="rounded-full border border-[#dce8df] px-5 py-3 text-sm font-bold text-[#365448]">Home</Link></div></section></main>;
}
