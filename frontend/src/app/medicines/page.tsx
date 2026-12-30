import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { MedicineSearch } from "./MedicineSearch";

export const metadata = {
  title: "Medicine availability | Aarogya Pharmacy",
  description: "Search the illustrative medicine catalogue for this pharmacy website demo.",
};

export default function MedicinesPage() {
  return <main className="min-h-screen bg-[#f6faf7] py-10">
    <div className="container">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#648074]"><ArrowLeft size={16}/> Back to home</Link>
      <div className="mt-10 max-w-2xl"><p className="text-xs font-bold uppercase tracking-[.15em] text-[#16835d]">Medicine directory</p><h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#183b30]">Search medicines.</h1><p className="mt-3 text-sm leading-7 text-[#71847a]">Find a medicine by name, brand or generic name. Availability is shown with its publication date on a live pharmacy website.</p></div>
      <div className="mt-8 max-w-3xl"><MedicineSearch/></div>
    </div>
  </main>;
}
