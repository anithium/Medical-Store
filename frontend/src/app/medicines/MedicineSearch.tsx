"use client";

import { useMemo, useState } from "react";
import { Search, Pill } from "lucide-react";

type Medicine = { name: string; brand: string; generic: string; strength: string; form: string; availability: string };

const demoItems: Medicine[] = [
  { name: "Paracetamol", brand: "Demo brand A", generic: "Paracetamol", strength: "500 mg", form: "Tablet", availability: "Not confirmed" },
  { name: "Cetirizine", brand: "Demo brand B", generic: "Cetirizine", strength: "10 mg", form: "Tablet", availability: "Not confirmed" },
  { name: "Oral Rehydration Salts", brand: "ORS", generic: "Glucose electrolyte solution", strength: "Standard sachet", form: "Powder", availability: "Not confirmed" },
  { name: "Amoxicillin", brand: "Demo brand C", generic: "Amoxicillin", strength: "500 mg", form: "Capsule", availability: "Not confirmed" },
];

export function MedicineSearch() {
  const [query, setQuery] = useState("");
  const [form, setForm] = useState("All");
  const items = useMemo(() => demoItems.filter((item) => {
    const haystack = [item.name, item.brand, item.generic, item.strength].join(" ").toLowerCase();
    return haystack.includes(query.toLowerCase()) && (form === "All" || item.form === form);
  }), [query, form]);

  return <div>
    <div className="flex flex-col gap-3 rounded-2xl border border-[#e3ece7] bg-white p-3 sm:flex-row">
      <label className="flex flex-1 items-center gap-3 px-2"><Search size={19} className="text-[#16835d]"/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search medicine, brand or generic name" className="w-full bg-transparent py-2 text-sm outline-none" aria-label="Search medicines"/></label>
      <select value={form} onChange={(e) => setForm(e.target.value)} className="rounded-xl border border-[#e3ece7] bg-[#fbfdfb] px-4 py-2 text-sm" aria-label="Filter by dosage form"><option>All</option><option>Tablet</option><option>Capsule</option><option>Powder</option></select>
    </div>
    <div className="mt-5 flex items-center justify-between text-xs text-[#82948b]"><span>{items.length} demo results</span><span>Availability not live</span></div>
    <div className="mt-3 space-y-3">
      {items.map((item) => <article key={item.name} className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#e3ece7] bg-white p-4">
        <span className="grid size-11 place-items-center rounded-xl bg-[#eaf6ee] text-[#16835d]"><Pill size={20}/></span>
        <div className="min-w-0 flex-1"><h3 className="font-bold">{item.name}</h3><p className="mt-1 text-xs text-[#82948b]">{item.brand} · {item.generic} · {item.strength} · {item.form}</p></div>
        <span className="rounded-full bg-[#fff5dc] px-3 py-1.5 text-xs font-semibold text-[#8c7137]">{item.availability}</span>
      </article>)}
      {items.length === 0 && <div className="rounded-2xl border border-dashed border-[#dce8df] bg-white p-10 text-center text-sm text-[#82948b]">No demo medicines match your search.</div>}
    </div>
    <p className="mt-4 text-xs leading-6 text-[#87958d]">This is fictional demo data. The production client site will display only the pharmacy's latest reviewed and published stock snapshot.</p>
  </div>;
}
