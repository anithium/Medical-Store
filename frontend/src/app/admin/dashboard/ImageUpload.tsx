"use client";

import { useState } from "react";
import { ImagePlus, LoaderCircle, UploadCloud } from "lucide-react";

type Props = { value: string; onChange: (url: string) => void; apiBase: string; slug: string; label: string; hint?: string };

export function ImageUpload({ value, onChange, apiBase, slug, label, hint }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(file?: File) {
    if (!file) return;
    setError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be 5 MB or smaller.");
      return;
    }
    setBusy(true);
    try {
      const signatureResponse = await fetch(`${apiBase}/api/v1/admin/${encodeURIComponent(slug)}/uploads/signature`, {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({})
      });
      const signed = await signatureResponse.json();
      if (!signatureResponse.ok) throw new Error(signed?.error?.message ?? "Unable to prepare image upload.");
      const { cloudName, apiKey, timestamp, folder, signature } = signed.data;
      const form = new FormData();
      form.append("file", file);
      form.append("api_key", apiKey);
      form.append("timestamp", String(timestamp));
      form.append("folder", folder);
      form.append("signature", signature);
      const uploadResponse = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: "POST", body: form });
      const uploaded = await uploadResponse.json();
      if (!uploadResponse.ok || !uploaded.secure_url) throw new Error(uploaded?.error?.message ?? "Image upload failed.");
      onChange(uploaded.secure_url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Image upload failed.");
    } finally { setBusy(false); }
  }

  return <div className="space-y-2">
    <span className="block text-xs font-bold text-[#60776c]">{label}</span>
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#dce8df] bg-[#fbfdfb] p-3">
      {value ? <img src={value} alt="" className="size-14 rounded-xl border border-[#e3ece7] bg-white object-cover"/> : <span className="grid size-14 place-items-center rounded-xl bg-[#eaf6ee] text-[#16835d]"><ImagePlus size={22}/></span>}
      <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-[#365448]">{value ? "Image selected" : "No image selected"}</p><p className="mt-1 text-[11px] text-[#82948b]">{hint ?? "JPG, PNG or WebP · up to 5 MB"}</p></div>
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#16835d] px-3 py-2.5 text-xs font-bold text-white">
        {busy ? <LoaderCircle size={14} className="animate-spin"/> : <UploadCloud size={14}/>}
        {busy ? "Uploading" : "Upload"}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={busy} onChange={e => { void upload(e.target.files?.[0]); e.target.value = ""; }}/>
      </label>
    </div>
    <label className="block text-[11px] font-semibold text-[#82948b]">Or paste an image URL<input type="url" value={value} onChange={e=>onChange(e.target.value)} placeholder="https://…" className="mt-1 w-full rounded-lg border border-[#dce8df] bg-white px-3 py-2.5 text-xs text-[#183b30] outline-none focus:border-[#16835d]"/></label>
    {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
  </div>;
}
