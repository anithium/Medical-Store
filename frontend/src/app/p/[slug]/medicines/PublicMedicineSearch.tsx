"use client";

import { useMemo, useState } from "react";
import { Search, Pill, SlidersHorizontal } from "lucide-react";

export type PublicMedicine = {
  name: string;
  itemType?: "medicine" | "medical_device";
  brandName?: string;
  genericName?: string;
  manufacturer?: string;
  strength?: string;
  dosageForm?: string;
  packSize?: string;
  availability: "in_stock" | "out_of_stock" | "not_confirmed";
  priceToRetailer?: number;
  priceToConsumer?: number;
};

export function PublicMedicineSearch({ items, hospitalMode }: { items: PublicMedicine[]; hospitalMode: boolean }) {
  const [query, setQuery] = useState("");
  const [availability, setAvailability] = useState("all");
  const results = useMemo(() => items.filter(item => {
    const searchable = [item.name,item.brandName,item.genericName,item.manufacturer,item.strength,item.dosageForm].filter(Boolean).join(" ").toLowerCase();
    return searchable.includes(query.trim().toLowerCase()) && (availability === "all" || item.availability === availability);
  }), [items,query,availability]);
  const statusLabel = (status: string) => status === "in_stock" ? "In stock" : status === "out_of_stock" ? "Out of stock" : "Not confirmed";
  return <section>
    <div className="flex flex-col gap-3 rounded-2xl border border-[#e3ece7] bg-white p-3 sm:flex-row">
      <label className="flex min-w-0 flex-1 items-center gap-3 px-2"><Search size={18} className="shrink-0 text-[#16835d]"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search medicine, brand, generic or manufacturer" aria-label="Search published medicines" className="w-full bg-transparent py-2 text-sm text-[#183b30] outline-none"/></label>
      <label className="flex items-center gap-2 rounded-xl bg-[#f6faf7] px-3 py-2 text-xs font-semibold text-[#60776c]"><SlidersHorizontal size={15}/><select value={availability} onChange={e=>setAvailability(e.target.value)} aria-label="Filter by availability" className="bg-transparent outline-none"><option value="all">All availability</option><option value="in_stock">In stock</option><option value="out_of_stock">Out of stock</option><option value="not_confirmed">Not confirmed</option></select></label>
    </div>
    <div className="mt-5 flex items-center justify-between text-xs text-[#82948b]"><span>{results.length} of {items.length} medicines</span><span>Published catalogue</span></div>
    <div className="mt-3 space-y-3">
      {results.map((item,index)=><article key={item.name+"-"+index} className="rounded-2xl border border-[#e3ece7] bg-white p-4 sm:p-5"><div className="flex flex-wrap items-center gap-4"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#eaf6ee] text-[#16835d]"><Pill size={20}/></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="font-bold text-[#183b30]">{item.name}</h2>{item.itemType==="medical_device" && <span className="rounded-full bg-[#eef3fb] px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-[#536b91]">Medical device</span>}</div><p className="mt-1 text-xs leading-5 text-[#82948b]">{[item.brandName,item.genericName,item.manufacturer,item.strength,item.dosageForm,item.packSize].filter(Boolean).join(" · ")}</p></div><span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${item.availability==="in_stock"?"bg-[#eaf7ef] text-[#24734b]":item.availability==="out_of_stock"?"bg-[#fff0ed] text-[#a54d3f]":"bg-[#fff7e4] text-[#8c7137]"}`}>{statusLabel(item.availability)}</span></div>
      {hospitalMode && <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#edf2ee] pt-3 text-sm"><div><p className="text-[11px] text-[#82948b]">PTR · Purchase price</p><p className="mt-1 font-bold text-[#183b30]">{item.priceToRetailer==null?"Not published":`₹${item.priceToRetailer.toFixed(2)}`}</p></div><div><p className="text-[11px] text-[#82948b]">PTC · Patient price</p><p className="mt-1 font-bold text-[#183b30]">{item.priceToConsumer==null?"Not published":`₹${item.priceToConsumer.toFixed(2)}`}</p></div></div>}
      </article>)}
      {results.length===0 && <div className="rounded-2xl border border-dashed border-[#dce8df] bg-white p-10 text-center"><p className="font-semibold text-[#365448]">No matching medicines</p><p className="mt-2 text-sm text-[#82948b]">Try another medicine name or clear the availability filter.</p></div>}
    </div>
  </section>;
}
