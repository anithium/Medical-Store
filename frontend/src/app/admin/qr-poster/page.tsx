"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import QRCode from "qrcode";
import { ArrowLeft, Printer, ShieldCheck } from "lucide-react";

function PosterContent() {
  const params = useSearchParams();
  const slug = params?.get("slug") ?? "";
  const [siteUrl, setSiteUrl] = useState("");
  const [pharmacyName, setPharmacyName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [qr, setQr] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug) return;
    const url = `${window.location.origin}/p/${encodeURIComponent(slug)}`;
    setSiteUrl(url);
    QRCode.toDataURL(url, { width: 480, margin: 2, errorCorrectionLevel: "H", color: { dark: "#153b2d", light: "#ffffff" } })
      .then(setQr)
      .catch(() => setError("The QR code could not be generated."));
    const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";
    fetch(`${base}/api/v1/admin/${encodeURIComponent(slug)}/pharmacy`, { credentials: "include" })
      .then(response => response.ok ? response.json() : null)
      .then(payload => { if (payload?.data) { setPharmacyName(payload.data.legalName ?? ""); setLogoUrl(payload.data.logoUrl ?? ""); } })
      .catch(() => undefined);
  }, [slug]);

  if (!slug) return <main className="grid min-h-screen place-items-center bg-[#f4f8f5] p-6"><div className="rounded-2xl bg-white p-8 text-center shadow-sm"><h1 className="text-xl font-bold">Pharmacy site ID missing</h1><Link href="/admin/login" className="mt-4 inline-block text-sm font-bold text-[#16835d]">Return to sign in</Link></div></main>;

  return <main className="min-h-screen bg-[#f4f8f5] px-4 py-8 text-[#183b30] print:bg-white print:p-0">
    <div className="mx-auto max-w-3xl print:max-w-none">
      <div className="mb-5 flex items-center justify-between print:hidden">
        <Link href={`/admin/dashboard?slug=${encodeURIComponent(slug)}`} className="inline-flex items-center gap-2 text-sm font-semibold text-[#60776c]"><ArrowLeft size={16}/> Back to dashboard</Link>
        <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl bg-[#16835d] px-4 py-3 text-sm font-bold text-white"><Printer size={16}/> Print counter poster</button>
      </div>
      <article className="overflow-hidden rounded-[28px] border border-[#dce9df] bg-white shadow-[0_24px_80px_rgba(23,65,45,.08)] print:rounded-none print:border-0 print:shadow-none">
        <header className="bg-[#eaf5ee] px-8 py-9 text-center sm:px-14">
          {logoUrl ? <img src={logoUrl} alt="" className="mx-auto size-14 rounded-2xl bg-white object-contain p-1"/> : <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-white text-[#16835d]"><ShieldCheck size={28}/></span>}
          <p className="mt-5 text-xs font-extrabold uppercase tracking-[.22em] text-[#16835d]">{pharmacyName || "Pharmacy information"}</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Scan to view our pharmacy details</h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#60776c]">Access {pharmacyName || "our pharmacy"} profile, licence disclosures, pharmacist information and latest published medicine availability.</p>
        </header>
        <div className="grid items-center gap-8 px-8 py-10 sm:grid-cols-[1fr_250px] sm:px-14">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#16835d]">Scan this QR code</p>
            <h2 className="mt-3 text-2xl font-bold">Your pharmacy information, one scan away.</h2>
            <p className="mt-3 text-sm leading-7 text-[#71847a]">Use your phone camera to scan the code. The page opens directly on your pharmacy's public website.</p>
            <div className="mt-6 rounded-xl border border-[#e3ece7] bg-[#f8fbf9] p-4">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#82948b]">Website address</p>
              <p className="mt-2 break-all text-sm font-semibold text-[#183b30]">{siteUrl}</p>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[250px] rounded-2xl border border-[#e3ece7] bg-white p-3">
            {qr ? <img src={qr} alt="QR code for this pharmacy's public website" className="block aspect-square w-full"/> : <div className="grid aspect-square place-items-center text-center text-sm text-[#82948b]">{error || "Generating QR code…"}</div>}
            <p className="pb-2 pt-1 text-center text-[10px] font-bold uppercase tracking-[.14em] text-[#82948b]">Scan with your camera</p>
          </div>
        </div>
        <section className="border-t border-[#edf2ee] bg-[#fbfdfb] px-8 py-6 sm:px-14"><p className="text-center text-xs font-extrabold uppercase tracking-[.16em] text-[#16835d]">Medicine safety · Adverse drug reaction reporting</p><p className="mt-2 text-center text-sm text-[#60776c]">If you suspect an adverse reaction after taking a medicine, report it to the Pharmacovigilance Programme of India (PvPI).</p><p className="mt-3 text-center text-2xl font-extrabold tracking-wide text-[#183b30]">1800 180 3024</p><p className="mt-2 text-center text-xs text-[#82948b]">Display the official PvPI QR poster beside this pharmacy website QR.</p><a href="https://cdsco.gov.in/opencms/resources/UploadCDSCOWeb/2018/UploadCircularFile/ADR%20QR%20Code.pdf" target="_blank" rel="noreferrer" className="mt-3 block text-center text-xs font-bold text-[#16835d]">Open official CDSCO / PvPI QR poster ↗</a></section><footer className="border-t border-[#edf2ee] px-8 py-5 text-center text-xs text-[#82948b] sm:px-14">Please contact the pharmacy directly if you need help accessing this information.</footer>
      </article>
      <p className="mt-4 text-center text-xs text-[#82948b] print:hidden">Print on A4 paper. Check the printed QR code with a phone before displaying it at the counter.</p>
    </div>
    <style jsx global>{`@media print { @page { size: A4; margin: 12mm; } body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`}</style>
  </main>;
}

export default function PharmacyQrPosterPage() {
  return <Suspense fallback={<main className="grid min-h-screen place-items-center">Preparing poster…</main>}><PosterContent /></Suspense>;
}
