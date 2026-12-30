"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";

export function AdminLoginForm({ defaultSlug }: { defaultSlug?: string }) {
  const router = useRouter();
  const [slug, setSlug] = useState(defaultSlug ?? process.env.NEXT_PUBLIC_DEFAULT_PHARMACY_SLUG ?? "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";
      const response = await fetch(`${base}/api/v1/auth/${encodeURIComponent(slug)}/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error?.message ?? "Unable to sign in.");
      router.push(`/admin/dashboard?slug=${encodeURIComponent(slug)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in. Please try again.");
    } finally { setBusy(false); }
  }

  return <form onSubmit={submit} className="mt-8 space-y-4">
    <label className="block text-sm font-semibold text-[#365448]">Pharmacy site ID<input required value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="your-pharmacy-slug" className="mt-2 w-full rounded-xl border border-[#dce8df] bg-[#fbfdfb] px-4 py-3 outline-none focus:border-[#16835d]"/></label>
    <label className="block text-sm font-semibold text-[#365448]">Email address<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@pharmacy.in" className="mt-2 w-full rounded-xl border border-[#dce8df] bg-[#fbfdfb] px-4 py-3 outline-none focus:border-[#16835d]"/></label>
    <label className="relative block text-sm font-semibold text-[#365448]">Password<input required type={showPassword?"text":"password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="mt-2 w-full rounded-xl border border-[#dce8df] bg-[#fbfdfb] px-4 py-3 pr-12 outline-none focus:border-[#16835d]"/><button type="button" onClick={()=>setShowPassword(value=>!value)} aria-label={showPassword?"Hide password":"Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#82948b]">{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></label>
    {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <button type="submit" disabled={busy} className="w-full rounded-xl bg-[#16835d] px-4 py-3.5 text-sm font-bold text-white disabled:opacity-60">{busy ? "Signing in…" : "Sign in securely"}</button>
  </form>;
}
