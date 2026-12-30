"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Activity, BadgeCheck, Boxes, Building2, ClipboardList, FileBadge, LogOut, Plus, RefreshCw, Save, ShieldCheck, Stethoscope, Upload, Users, X } from "lucide-react";
import { ImageUpload } from "./ImageUpload";

type Overview = {
  pharmacy: { legalName: string; isPublished: boolean; pharmacyType?: "retail" | "hospital_inpatient" } | null;
  role?: "owner" | "manager" | "staff" | "platform_admin";
  medicines: { active: number };
  licences: { total: number; verified: number };
  pharmacists: { total: number; active: number };
  latestStockPublication: { version: number; itemCount: number; publishedAt: string } | null;
};
type Medicine = { _id: string; name: string; brandName?: string; genericName?: string; manufacturer?: string; strength?: string; dosageForm?: string; priceToRetailer?: number; priceToConsumer?: number };
type InventoryRow = { medicine: Medicine; quantity: number; availability: string };
type Licence = { _id: string; licenceType: string; licenceNumber: string; licenceHolderName: string; verificationStatus: string };
type Pharmacist = { _id: string; name: string; registrationNumber: string; qualification?: string; photoUrl?: string; isActive: boolean };
type EditRecord = { type: "licences" | "pharmacists" | "medicines"; id: string; title: string; fields: Array<{ key: string; label: string; value: string; inputType?: string }> };

const inputClass = "mt-1.5 w-full rounded-xl border border-[#dce8df] bg-white px-3.5 py-3 text-sm text-[#183b30] outline-none transition focus:border-[#16835d] focus:ring-2 focus:ring-[#16835d]/10";
const cardClass = "rounded-2xl border border-[#e3ece7] bg-white p-5 sm:p-6";
const emptyOverview: Overview = { pharmacy: null, medicines: { active: 0 }, licences: { total: 0, verified: 0 }, pharmacists: { total: 0, active: 0 }, latestStockPublication: null };

function AdminDashboardContent() {
  const params = useSearchParams();
  const router = useRouter();
  const slug = params.get("slug") ?? "";
  const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";
  const [overview, setOverview] = useState<Overview>(emptyOverview);
  const [inventory, setInventory] = useState<InventoryRow[]>([]);
  const [licences, setLicences] = useState<Licence[]>([]);
  const [pharmacists, setPharmacists] = useState<Pharmacist[]>([]);
  const [section, setSection] = useState("overview");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [editRecord, setEditRecord] = useState<EditRecord | null>(null);
  const [pharmacy, setPharmacy] = useState({ pharmacyType: "retail", logoUrl: "", legalName: "", licenceHolderName: "", premisesAddress: "", phone: "", email: "", mapUrl: "" });
  const [medicine, setMedicine] = useState({ name: "", brandName: "", genericName: "", manufacturer: "", strength: "", dosageForm: "", packSize: "", sku: "", priceToRetailer: "", priceToConsumer: "" });
  const [licence, setLicence] = useState({ licenceType: "", licenceNumber: "", licenceHolderName: "", licensedAddress: "", validUntil: "" });
  const [person, setPerson] = useState({ name: "", registrationNumber: "", photoUrl: "", qualification: "" });

  const request = useCallback(async (path: string, method = "GET", body?: unknown) => {
    const response = await fetch(`${base}/api/v1/admin/${encodeURIComponent(slug)}/${path}`, {
      method, credentials: "include", headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined
    });
    const payload = await response.json().catch(() => ({}));
    if (response.status === 401) { router.push(`/admin/login?slug=${encodeURIComponent(slug)}`); throw new Error("Your session has expired. Please sign in again."); }
    if (!response.ok) throw new Error(payload?.error?.message ?? "Request failed. Please try again.");
    return payload.data;
  }, [base, router, slug]);

  const load = useCallback(async () => {
    if (!slug) return;
    setError("");
    try {
      const [o, inv, lic, ph, profile] = await Promise.all([
        request("overview"), request("inventory"), request("licences"), request("pharmacists"),
        request("pharmacy").catch((e: unknown) => {
          if (e instanceof Error && e.message.includes("not been created")) return null;
          throw e;
        })
      ]);
      setOverview(o);
      setInventory(inv);
      setLicences(lic);
      setPharmacists(ph);
      if (profile) setPharmacy({ pharmacyType: profile.pharmacyType ?? "retail", logoUrl: profile.logoUrl ?? "", legalName: profile.legalName ?? "", licenceHolderName: profile.licenceHolderName ?? "", premisesAddress: profile.premisesAddress ?? "", phone: profile.phone ?? "", email: profile.email ?? "", mapUrl: profile.mapUrl ?? "" });
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to load dashboard."); }
  }, [base, request, slug]);

  useEffect(() => { void load(); }, [load]);

  async function act(path: string, method: string, body?: unknown, success = "Saved successfully.") {
    setBusy(true); setNotice(""); setError("");
    try { await request(path, method, body); setNotice(success); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Action failed."); }
    finally { setBusy(false); }
  }
  async function logout() {
    try { await fetch(`${base}/api/v1/auth/${encodeURIComponent(slug)}/logout`, { method: "POST", credentials: "include" }); }
    finally { router.push("/admin/login"); }
  }

  if (!slug) return <main className="grid min-h-screen place-items-center bg-[#f4f8f5] p-6"><section className={cardClass+" max-w-md text-center"}><h1 className="text-xl font-bold text-[#183b30]">Pharmacy site ID missing</h1><p className="mt-2 text-sm text-[#71847a]">Please sign in again to open your pharmacy workspace.</p><Link href="/admin/login" className="mt-5 inline-block rounded-xl bg-[#16835d] px-5 py-3 text-sm font-bold text-white">Go to sign in</Link></section></main>;

  const stockIsFresh = Boolean(overview.latestStockPublication?.publishedAt && Date.now() - new Date(overview.latestStockPublication.publishedAt).getTime() <= 7 * 24 * 60 * 60 * 1000);
  const hospitalPricingComplete = overview.pharmacy?.pharmacyType !== "hospital_inpatient" || (inventory.length > 0 && inventory.every(row => row.medicine.priceToRetailer != null && row.medicine.priceToConsumer != null && Boolean(row.medicine.manufacturer && row.medicine.brandName && row.medicine.genericName)));
  const complianceChecks = [
    { label: "Pharmacy name and licensed premises", complete: Boolean(pharmacy.legalName.trim() && pharmacy.licenceHolderName.trim() && pharmacy.premisesAddress.trim()) },
    { label: "At least one verified drug licence", complete: overview.licences.verified > 0 },
    { label: "Appointed pharmacist with photo", complete: pharmacists.some(person => person.isActive && Boolean(person.photoUrl)) },
    { label: "Stock snapshot updated within 7 days", complete: stockIsFresh },
    { label: "Public pharmacy profile published", complete: Boolean(overview.pharmacy?.isPublished) },
    ...(overview.pharmacy?.pharmacyType === "hospital_inpatient" ? [{ label: "Hospital medicine manufacturer, brand, generic, PTR and PTC fields", complete: hospitalPricingComplete }] : [])
  ];

  const nav = [{ id: "overview", label: "Overview", icon: Activity }, { id: "pharmacy", label: "Pharmacy profile", icon: Building2 }, { id: "licences", label: "Drug licences", icon: FileBadge }, { id: "pharmacists", label: "Pharmacists", icon: Stethoscope }, { id: "medicines", label: "Medicine catalogue", icon: Boxes }, { id: "inventory", label: "Inventory & publish", icon: ClipboardList }];
  return <main className="min-h-screen bg-[#f4f8f5] text-[#183b30]">
    <header className="sticky top-0 z-20 border-b border-[#e1ebe4] bg-white/95 backdrop-blur"><div className="container flex h-[70px] items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#e8f5ec] text-[#16835d]"><ShieldCheck size={21}/></span><div><p className="text-sm font-bold">{overview.pharmacy?.legalName ?? "Pharmacy workspace"}</p><p className="text-[11px] text-[#82948b]">Site ID: {slug}</p></div></div><div className="flex items-center gap-2"><button onClick={() => void load()} className="grid size-10 place-items-center rounded-xl border border-[#e2ebe4] text-[#648074]" aria-label="Refresh"><RefreshCw size={16}/></button><button onClick={logout} className="inline-flex items-center gap-2 rounded-xl border border-[#e2ebe4] px-3 py-2.5 text-xs font-bold text-[#648074]"><LogOut size={15}/> Sign out</button></div></div></header>
    <div className="container grid gap-6 py-7 lg:grid-cols-[220px_1fr]">
      <aside className="h-fit rounded-2xl border border-[#e3ece7] bg-white p-3"><p className="px-3 pb-3 pt-2 text-[10px] font-extrabold uppercase tracking-[.16em] text-[#94a49b]">Workspace</p>{nav.map(item=><button key={item.id} onClick={() => setSection(item.id)} className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${section===item.id?"bg-[#eaf5ee] text-[#16835d]":"text-[#71847a] hover:bg-[#f5f9f6]"}`}><item.icon size={17}/>{item.label}</button>)}<div className="mt-3 border-t border-[#edf2ee] pt-3"><Link href={`/p/${slug}`} target="_blank" className="block rounded-xl px-3 py-3 text-xs font-bold text-[#16835d] hover:bg-[#f5f9f6]">View public website ↗</Link>
<Link href={`/admin/qr-poster?slug=${encodeURIComponent(slug)}`} className="block rounded-xl px-3 py-3 text-xs font-bold text-[#16835d] hover:bg-[#f5f9f6]">Print QR counter poster</Link></div></aside>
      <section className="min-w-0">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="text-[11px] font-extrabold uppercase tracking-[.16em] text-[#16835d]">Store management</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">{nav.find(n=>n.id===section)?.label}</h1><p className="mt-1 text-sm text-[#82948b]">Manage your public pharmacy information and stock records.</p></div><span className={`rounded-full px-3 py-2 text-xs font-bold ${overview.pharmacy?.isPublished?"bg-[#e7f5eb] text-[#16835d]":"bg-[#fff5dc] text-[#8c7137]"}`}>{overview.pharmacy?.isPublished?"Website published":"Website unpublished"}</span></div>
        {notice && <div role="status" className="mb-4 rounded-xl border border-[#cce8d5] bg-[#eff9f2] px-4 py-3 text-sm text-[#24734b]">{notice}</div>}
        {error && <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {section==="overview" && <><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[{label:"Active medicines",value:overview.medicines.active,icon:Boxes},{label:"Verified licences",value:`${overview.licences.verified}/${overview.licences.total}`,icon:FileBadge},{label:"Active pharmacists",value:`${overview.pharmacists.active}/${overview.pharmacists.total}`,icon:Users},{label:"Latest stock version",value:overview.latestStockPublication? `v${overview.latestStockPublication.version}`:"—",icon:ClipboardList}].map(x=><article key={x.label} className={cardClass}><x.icon size={18} className="text-[#16835d]"/><p className="mt-4 text-xs font-semibold text-[#82948b]">{x.label}</p><p className="mt-1 text-2xl font-bold">{x.value}</p></article>)}</div><div className="mt-4 grid gap-4 xl:grid-cols-2"><article className={cardClass}><h2 className="font-bold">Weekly stock publication</h2><p className="mt-2 text-sm leading-6 text-[#71847a]">{overview.latestStockPublication?`Version ${overview.latestStockPublication.version} · ${overview.latestStockPublication.itemCount} items · ${new Date(overview.latestStockPublication.publishedAt).toLocaleString("en-IN")}`:"No stock snapshot published yet."}</p><button disabled={busy} onClick={()=>void act("stock/publish","POST",{},"Stock snapshot published.")} className="mt-5 rounded-xl bg-[#16835d] px-4 py-3 text-sm font-bold text-white disabled:opacity-50">Publish latest stock</button></article><article className={cardClass}><h2 className="font-bold">Setup checklist</h2><ul className="mt-4 space-y-3 text-sm text-[#71847a]">{complianceChecks.map(item=><li key={item.label} className="flex items-start gap-2"><span className={item.complete?"font-bold text-[#16835d]":"font-bold text-[#b27b25]"}>{item.complete?"✓":"○"}</span><span>{item.label}</span></li>)}</ul><p className="mt-4 text-xs leading-5 text-[#82948b]">This is an operational checklist, not a government compliance certificate. Confirm the signed direction and required stock format with your district Drug Inspector.</p><button disabled={busy} onClick={()=>void act("pharmacy/publish","POST",{},"Pharmacy website published.")} className="mt-5 rounded-xl border border-[#cfe2d5] px-4 py-3 text-sm font-bold text-[#16835d] disabled:opacity-50">Publish pharmacy profile</button></article></div></>}
        {section==="pharmacy" && <form className={cardClass+" grid gap-4 sm:grid-cols-2"} onSubmit={e=>{e.preventDefault();void act("pharmacy","PATCH",pharmacy,"Pharmacy profile saved. It is unpublished until reviewed and republished.");}}><div className="sm:col-span-2"><h2 className="font-bold">Licensed pharmacy details</h2><p className="mt-1 text-xs text-[#82948b]">Enter details exactly as they appear on the current licence.</p></div><label className="sm:col-span-2 text-xs font-bold text-[#60776c]">Pharmacy category<select className={inputClass} value={pharmacy.pharmacyType} onChange={e=>setPharmacy({...pharmacy,pharmacyType:e.target.value})}><option value="retail">Independent retail pharmacy</option><option value="hospital_inpatient">Hospital / in-patient pharmacy (PTR/PTC disclosure)</option></select></label>{([["legalName","Pharmacy legal name"],["licenceHolderName","Licence holder name"],["premisesAddress","Complete licensed premises address"],["phone","Phone number"],["email","Email address"],["mapUrl","Google Maps URL"]] as const).map(([key,label])=><label key={key} className={key==="premisesAddress"?"sm:col-span-2 text-xs font-bold text-[#60776c]":"text-xs font-bold text-[#60776c]"}>{label}{key==="premisesAddress"?<textarea required rows={3} className={inputClass} value={pharmacy[key]} onChange={e=>setPharmacy({...pharmacy,[key]:e.target.value})}/>:<input required={["legalName","licenceHolderName"].includes(key)} type={key==="email"?"email":key==="mapUrl"?"url":"text"} className={inputClass} value={pharmacy[key]} onChange={e=>setPharmacy({...pharmacy,[key]:e.target.value})}/>}</label>)}<div className="sm:col-span-2"><ImageUpload value={pharmacy.logoUrl} onChange={value=>setPharmacy({...pharmacy,logoUrl:value})} apiBase={base} slug={slug} label="Pharmacy logo" hint="Use approved pharmacy branding."/></div><div className="sm:col-span-2"><button disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-[#16835d] px-5 py-3 text-sm font-bold text-white disabled:opacity-50"><Save size={16}/> Save pharmacy profile</button></div></form>}
        {section==="licences" && <div className="space-y-4"><form className={cardClass+" grid gap-3 sm:grid-cols-2"} onSubmit={e=>{e.preventDefault();void act("licences","POST",{...licence,validUntil:licence.validUntil?new Date(licence.validUntil+"T00:00:00.000Z").toISOString():undefined},"Licence record added.");}}><h2 className="sm:col-span-2 font-bold">Add drug licence</h2>{([["licenceType","Licence type"],["licenceNumber","Licence number"],["licenceHolderName","Licence holder"],["licensedAddress","Licensed address"],["validUntil","Valid until"]] as const).map(([key,label])=><label key={key} className="text-xs font-bold text-[#60776c]">{label}<input required={key!=="validUntil"} type={key==="validUntil"?"date":"text"} className={inputClass} value={licence[key]} onChange={e=>setLicence({...licence,[key]:e.target.value})}/></label>)}<button disabled={busy} className="sm:col-span-2 inline-flex w-fit items-center gap-2 rounded-xl bg-[#16835d] px-5 py-3 text-sm font-bold text-white"><Plus size={16}/> Add licence</button></form><div className={cardClass}><h2 className="mb-4 font-bold">Licence records</h2>{licences.length?licences.map(x=><div key={x._id} className="flex flex-wrap items-center justify-between gap-3 border-t border-[#edf2ee] py-3 text-sm"><div><p className="font-bold">{x.licenceType} · {x.licenceNumber}</p><p className="mt-1 text-xs text-[#82948b]">{x.licenceHolderName}</p></div><span className="rounded-full bg-[#f1f6f2] px-3 py-1 text-xs font-bold">{x.verificationStatus}</span>{x.verificationStatus!=="verified"&&overview.role==="owner"&&<button onClick={()=>void act(`licences/${x._id}/verify`,"PATCH",{},"Licence marked verified. Confirm this only after checking the original document.")} className="text-xs font-bold text-[#16835d]">Mark verified</button>}{x.verificationStatus!=="verified"&&overview.role!=="owner"&&<span className="text-xs text-[#82948b]">Owner verification required</span>}{overview.role!=="staff"&&<button onClick={()=>{setEditRecord({type:"licences",id:x._id,title:"Edit drug licence",fields:[{key:"licenceType",label:"Licence type",value:x.licenceType},{key:"licenceNumber",label:"Licence number",value:x.licenceNumber},{key:"licenceHolderName",label:"Licence holder",value:x.licenceHolderName},{key:"licensedAddress",label:"Licensed address",value:x.licensedAddress??""},{key:"validUntil",label:"Valid until",value:x.validUntil?new Date(x.validUntil).toISOString().slice(0,10):"",inputType:"date"}]});}} className="text-xs font-bold text-[#16835d]">Edit</button>}{overview.role==="owner"&&<button onClick={()=>{if(window.confirm("Archive this licence record? It will no longer appear on the public website."))void act(`licences/${x._id}`,"DELETE",undefined,"Licence archived.");}} className="text-xs font-bold text-red-600">Archive</button>}</div>):<p className="text-sm text-[#82948b]">No licence records yet.</p>}</div></div>}
        {section==="pharmacists" && <div className="space-y-4"><form className={cardClass+" grid gap-3 sm:grid-cols-2"} onSubmit={e=>{e.preventDefault();void act("pharmacists","POST",{...person,photoConsentAccepted:true,photoConsentVersion:"pharmacist-photo-consent-v1"},"Pharmacist record added.");}}><h2 className="sm:col-span-2 font-bold">Add appointed pharmacist</h2>{([["name","Full name"],["registrationNumber","Registration number"],["qualification","Qualification"]] as const).map(([key,label])=><label key={key} className="text-xs font-bold text-[#60776c]">{label}<input required={key!=="qualification"} type="text" className={inputClass} value={person[key]} onChange={e=>setPerson({...person,[key]:e.target.value})}/></label>)}<div className="sm:col-span-2"><ImageUpload value={person.photoUrl} onChange={value=>setPerson({...person,photoUrl:value})} apiBase={base} slug={slug} label="Appointed pharmacist photograph" hint="Only upload a photograph with informed permission."/></div><label className="sm:col-span-2 flex items-start gap-2 text-xs leading-5 text-[#71847a]"><input type="checkbox" required className="mt-1"/> I have obtained and recorded the pharmacist's consent to publish this photo and information.</label><button disabled={busy} className="sm:col-span-2 inline-flex w-fit items-center gap-2 rounded-xl bg-[#16835d] px-5 py-3 text-sm font-bold text-white"><Plus size={16}/> Add pharmacist</button></form><div className={cardClass}><h2 className="mb-4 font-bold">Pharmacist records</h2>{pharmacists.length?pharmacists.map(x=><div key={x._id} className="flex justify-between gap-3 border-t border-[#edf2ee] py-3 text-sm"><div><p className="font-bold">{x.name}</p><p className="mt-1 text-xs text-[#82948b]">Registration: {x.registrationNumber} {x.qualification? "· "+x.qualification:""}</p></div><span className="text-xs font-bold text-[#16835d]">{x.isActive?"Active":"Inactive"}</span>{x.isActive&&overview.role!=="staff"&&<button onClick={()=>{setEditRecord({type:"pharmacists",id:x._id,title:"Edit pharmacist details",fields:[{key:"name",label:"Full name",value:x.name},{key:"registrationNumber",label:"Registration number",value:x.registrationNumber},{key:"qualification",label:"Qualification",value:x.qualification??""}]});}} className="text-xs font-bold text-[#16835d]">Edit</button>}{x.isActive&&overview.role!=="staff"&&<button onClick={()=>{if(window.confirm("Archive this pharmacist record?"))void act(`pharmacists/${x._id}`,"DELETE",undefined,"Pharmacist archived.");}} className="text-xs font-bold text-red-600">Archive</button>}</div>):<p className="text-sm text-[#82948b]">No pharmacist records yet.</p>}</div></div>}
        {section==="medicines" && <div className="space-y-4"><form className={cardClass+" grid gap-3 sm:grid-cols-2"} onSubmit={e=>{e.preventDefault();void act("medicines","POST",{...medicine,priceToRetailer:medicine.priceToRetailer===""?undefined:Number(medicine.priceToRetailer),priceToConsumer:medicine.priceToConsumer===""?undefined:Number(medicine.priceToConsumer)},"Medicine added to catalogue.");}}><h2 className="sm:col-span-2 font-bold">Add medicine</h2>{([["name","Medicine name"],["brandName","Brand name"],["genericName","Generic name"],["manufacturer","Manufacturer"],["strength","Strength"],["dosageForm","Dosage form"],["packSize","Pack size"],["sku","SKU / internal code"],["priceToRetailer","PTR (₹) — hospital mode"],["priceToConsumer","PTC (₹) — hospital mode"]] as const).map(([key,label])=><label key={key} className="text-xs font-bold text-[#60776c]">{label}<input required={key==="name"} type={key.startsWith("price")?"number":"text"} min={key.startsWith("price")?"0":undefined} step={key.startsWith("price")?"0.01":undefined} className={inputClass} value={medicine[key]} onChange={e=>setMedicine({...medicine,[key]:e.target.value})}/></label>)}<button disabled={busy} className="sm:col-span-2 inline-flex w-fit items-center gap-2 rounded-xl bg-[#16835d] px-5 py-3 text-sm font-bold text-white"><Plus size={16}/> Add medicine</button></form><div className={cardClass}><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold">Medicine catalogue · {inventory.length} items</h2><p className="mt-1 text-xs text-[#82948b]">Import CSV with headers: name, brandName, genericName, manufacturer, strength, dosageForm, packSize, sku, priceToRetailer, priceToConsumer. PTR/PTC are for hospital/in-patient pharmacy mode.</p></div><label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#cfe2d5] px-3 py-2 text-xs font-bold text-[#16835d]"><Upload size={15}/> Import CSV<input type="file" accept=".csv,text/csv" className="hidden" disabled={busy} onChange={async e=>{const file=e.target.files?.[0];if(!file)return;setBusy(true);setNotice("");setError("");try{const rows=parseMedicineCsv(await file.text());if(!rows.length)throw new Error("No medicine rows found. Check the CSV headers and contents.");const result=await request("medicines/import","POST",{rows});setNotice(`Imported ${result.importedCount} medicines; ${result.rejectedCount} rows need correction.`);if(result.rejected?.length)setError(result.rejected.slice(0,8).map((x:{row:number;message:string})=>`Row ${x.row}: ${x.message}`).join(" · "));await load();}catch(err){setError(err instanceof Error?err.message:"CSV import failed.");}finally{setBusy(false);e.target.value="";}}}/></label></div>{inventory.map(row=><div key={row.medicine._id} className="flex flex-wrap items-center justify-between gap-3 border-t border-[#edf2ee] py-3 text-sm"><div><p className="font-bold">{row.medicine.name}</p><p className="mt-1 text-xs text-[#82948b]">{[row.medicine.brandName,row.medicine.genericName,row.medicine.strength].filter(Boolean).join(" · ")}</p></div><span className="text-xs font-semibold text-[#648074]">{row.availability.replaceAll("_"," ")}</span>{overview.role!=="staff"&&<button onClick={()=>{setEditRecord({type:"medicines",id:row.medicine._id,title:"Edit medicine record",fields:[{key:"name",label:"Medicine name",value:row.medicine.name},{key:"brandName",label:"Brand name",value:row.medicine.brandName??""},{key:"genericName",label:"Generic name",value:row.medicine.genericName??""},{key:"manufacturer",label:"Manufacturer",value:row.medicine.manufacturer??""},{key:"strength",label:"Strength",value:row.medicine.strength??""},{key:"dosageForm",label:"Dosage form",value:row.medicine.dosageForm??""},{key:"priceToRetailer",label:"PTR (₹)",value:row.medicine.priceToRetailer==null?"":String(row.medicine.priceToRetailer),inputType:"number"},{key:"priceToConsumer",label:"PTC (₹)",value:row.medicine.priceToConsumer==null?"":String(row.medicine.priceToConsumer),inputType:"number"}]});}} className="text-xs font-bold text-[#16835d]">Edit</button>}{overview.role!=="staff"&&<button onClick={()=>{if(window.confirm(`Archive ${row.medicine.name}? It will be removed from future stock publications.`))void act(`medicines/${row.medicine._id}`,"DELETE",undefined,"Medicine archived.");}} className="text-xs font-bold text-red-600">Archive</button>}</div>)}</div></div>}
        {section==="inventory" && <div className={cardClass}><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold">Stock quantities</h2><p className="mt-1 text-xs text-[#82948b]">Internal quantities are not exposed on the public stock page.</p></div><button disabled={busy} onClick={()=>void act("stock/publish","POST",{},"Latest stock snapshot published.")} className="rounded-xl bg-[#16835d] px-4 py-3 text-xs font-bold text-white disabled:opacity-50">Publish stock snapshot</button></div>{inventory.length?inventory.map(row=><InventoryEditor key={row.medicine._id} row={row} disabled={busy} onSave={quantity=>void act(`inventory/${row.medicine._id}`,"PATCH",{quantity},"Inventory updated.")}/>):<p className="text-sm text-[#82948b]">Add medicines first to manage stock.</p>}</div>}

        {editRecord && <div className="fixed inset-0 z-50 grid place-items-center bg-[#122b22]/45 p-4" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setEditRecord(null);}}><form role="dialog" aria-modal="true" aria-labelledby="edit-record-title" onSubmit={e=>{e.preventDefault();const body:Record<string,unknown>={};for(const field of editRecord.fields){if(field.inputType==="number")body[field.key]=field.value===""?undefined:Number(field.value);else if(field.key==="validUntil")body[field.key]=field.value?new Date(field.value+"T00:00:00.000Z").toISOString():undefined;else body[field.key]=field.value;}const current=editRecord;void act(current.type+"/"+current.id,"PATCH",body,"Record updated.").then(()=>setEditRecord(null));}} className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"><div className="flex items-start justify-between gap-4"><div><p className="text-[11px] font-extrabold uppercase tracking-[.15em] text-[#16835d]">Record management</p><h2 id="edit-record-title" className="mt-2 text-xl font-bold">{editRecord.title}</h2></div><button type="button" onClick={()=>setEditRecord(null)} aria-label="Close editor" className="grid size-9 place-items-center rounded-full border border-[#e3ece7] text-[#71847a]"><X size={17}/></button></div><div className="mt-6 grid gap-4 sm:grid-cols-2">{editRecord.fields.map(field=><label key={field.key} className="text-xs font-bold text-[#60776c]">{field.label}<input type={field.inputType??"text"} min={field.inputType==="number"?"0":undefined} step={field.inputType==="number"?"0.01":undefined} value={field.value} onChange={e=>setEditRecord({...editRecord,fields:editRecord.fields.map(item=>item.key===field.key?{...item,value:e.target.value}:item)})} className={inputClass}/></label>)}</div><div className="mt-7 flex justify-end gap-2"><button type="button" onClick={()=>setEditRecord(null)} className="rounded-xl border border-[#dce8df] px-4 py-3 text-sm font-bold text-[#60776c]">Cancel</button><button disabled={busy} className="rounded-xl bg-[#16835d] px-5 py-3 text-sm font-bold text-white disabled:opacity-50">Save changes</button></div></form></div>}
      </section>
    </div>
  </main>;
}

function InventoryEditor({ row, disabled, onSave }: { row: InventoryRow; disabled: boolean; onSave: (quantity: number) => void }) {
  const [quantity, setQuantity] = useState(String(row.quantity));
  return <form onSubmit={e=>{e.preventDefault();const value=Number(quantity);if(Number.isInteger(value)&&value>=0)onSave(value);}} className="flex flex-wrap items-center gap-3 border-t border-[#edf2ee] py-3"><div className="min-w-[150px] flex-1"><p className="text-sm font-bold">{row.medicine.name}</p><p className="mt-1 text-xs text-[#82948b]">{row.availability.replaceAll("_"," ")}</p></div><label className="text-[11px] font-bold text-[#82948b]">Quantity<input type="number" min="0" step="1" value={quantity} onChange={e=>setQuantity(e.target.value)} className="mt-1 block w-24 rounded-lg border border-[#dce8df] px-3 py-2 text-sm"/></label><button disabled={disabled} className="mt-4 rounded-lg border border-[#cfe2d5] px-3 py-2 text-xs font-bold text-[#16835d] disabled:opacity-50">Save stock</button></form>;
}

export default function AdminDashboardPage() {
  return <Suspense fallback={<main className="grid min-h-screen place-items-center bg-[#f4f8f5] text-sm text-[#71847a]">Loading pharmacy workspace…</main>}><AdminDashboardContent /></Suspense>;
}

function parseMedicineCsv(source: string): Array<Record<string, string>> {
  const lines: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (char === '"' && quoted && source[i + 1] === '"') { cell += '"'; i++; }
    else if (char === '"') quoted = !quoted;
    else if (char === "," && !quoted) { row.push(cell.trim()); cell = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && source[i + 1] === "\n") i++;
      row.push(cell.trim()); if (row.some(Boolean)) lines.push(row);
      row = []; cell = "";
    } else cell += char;
  }
  row.push(cell.trim()); if (row.some(Boolean)) lines.push(row);
  if (lines.length < 2) return [];
  const headers = lines[0].map(value => value.replace(/^\uFEFF/, "").trim());
  const allowed = ["name", "brandName", "genericName", "manufacturer", "strength", "dosageForm", "packSize", "sku", "priceToRetailer", "priceToConsumer"];
  return lines.slice(1).map(values => Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""])))
    .map(record => Object.fromEntries(allowed.filter(key => typeof record[key] === "string" && record[key]).map(key => [key, record[key]])))
    .filter(record => Boolean(record.name));
}
