import Link from "next/link";
import { ArrowRight, BadgeCheck, Clock3, MapPin, Phone, Search, ShieldCheck, Stethoscope, Truck, Pill, Activity, HeartPulse } from "lucide-react";

const medicines = [
  { name: "Paracetamol", detail: "500 mg · Tablet · Example brand", status: "Availability shown at store", category: "Pain relief" },
  { name: "Cetirizine", detail: "10 mg · Tablet · Example brand", status: "Availability shown at store", category: "Allergy care" },
  { name: "ORS", detail: "Standard sachet · Oral rehydration salts", status: "Availability shown at store", category: "Hydration" },
];

const services = [
  { icon: Pill, title: "Medicine availability", copy: "Search the published stock list before visiting the pharmacy." },
  { icon: ShieldCheck, title: "Verified store details", copy: "Find the pharmacy's licence and licensed premises information." },
  { icon: Stethoscope, title: "Registered pharmacist", copy: "View the appointed pharmacist's public registration details." },
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden">
      <div className="bg-[#173d32] text-white">
        <div className="container flex min-h-10 items-center justify-between gap-3 text-xs">
          <span className="flex items-center gap-2"><BadgeCheck size={14}/> Public pharmacy information demo</span>
          <span className="hidden sm:block text-white/75">A sample white-label pharmacy website</span>
        </div>
      </div>

      <header className="container flex h-[82px] items-center justify-between gap-5">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-[#e3f4e9] text-[#16835d]"><HeartPulse size={25}/></span>
          <span><strong className="block text-[17px] tracking-tight">Aarogya Pharmacy</strong><small className="text-xs text-[#71847c]">Care you can count on</small></span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-semibold text-[#526a60] md:flex">
          <a href="#medicines" className="hover:text-[#16835d]">Medicines</a>
          <a href="#about" className="hover:text-[#16835d]">About pharmacy</a>
          <a href="#pharmacist" className="hover:text-[#16835d]">Pharmacist</a>
          <a href="#contact" className="hover:text-[#16835d]">Contact</a>
        </nav>
        <Link href="/admin/login" className="rounded-full border border-[#dce9e1] px-5 py-2.5 text-sm font-bold hover:bg-white">Store admin</Link>
      </header>

      <section className="relative bg-[#eaf5ee]">
        <div className="container grid min-h-[510px] items-center gap-12 py-16 lg:grid-cols-[1.08fr_.92fr]">
          <div className="relative z-10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#cfe5d7] bg-white/75 px-4 py-2 text-xs font-bold text-[#287451]"><span className="size-2 rounded-full bg-[#36a56d]"/> Your neighbourhood pharmacy</div>
            <h1 className="max-w-[650px] text-5xl leading-[1.08] font-semibold tracking-[-.055em] text-[#173d32] sm:text-6xl">Good health starts with <span className="text-[#16835d]">clear information.</span></h1>
            <p className="mt-6 max-w-[530px] text-base leading-8 text-[#60776c]">Explore pharmacy information, meet the registered pharmacist and check the latest published medicine availability before your visit.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#medicines" className="inline-flex items-center gap-2 rounded-full bg-[#16835d] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#16835d]/20 hover:bg-[#116849]">Explore medicines <ArrowRight size={17}/></a>
              <a href="#contact" className="rounded-full border border-[#c9ded0] bg-white px-6 py-3.5 text-sm font-bold text-[#244c3d] hover:bg-[#f9fffb]">Visit our store</a>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-xs font-semibold text-[#5e786a]">
              <span className="flex items-center gap-2"><ShieldCheck size={15} className="text-[#16835d}"/> Pharmacy information</span>
              <span className="flex items-center gap-2"><Clock3 size={15} className="text-[#16835d}"/> Published stock updates</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[470px]">
            <div className="absolute -inset-8 rounded-full bg-[#d6ecdd] blur-2xl"/>
            <div className="relative rounded-[32px] border border-white bg-white p-5 shadow-[0_30px_80px_rgba(31,83,56,.13)]">
              <div className="flex items-center justify-between border-b border-[#edf2ee] pb-4">
                <div><p className="text-sm font-bold">Medicine availability</p><p className="mt-1 text-xs text-[#82948b]">Sample catalogue preview</p></div>
                <span className="rounded-full bg-[#eaf7ef] px-3 py-1.5 text-[10px] font-bold text-[#16835d]">DEMO DATA</span>
              </div>
              <div className="my-4 flex items-center gap-3 rounded-xl border border-[#e4ece6] bg-[#fbfdfb] px-4 py-3 text-sm text-[#8a9b91]"><Search size={17}/> Search medicine name or brand</div>
              <div className="space-y-3">
                {medicines.map((m, i) => <div key={m.name} className="flex items-center gap-3 rounded-2xl bg-[#f7faf7] p-3.5">
                  <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#e6f3e9] text-[#16835d]"><Pill size={20}/></div>
                  <div className="min-w-0 flex-1"><p className="text-sm font-bold">{m.name}</p><p className="mt-1 truncate text-xs text-[#82948b]">{m.detail}</p></div>
                  <span className="size-2 rounded-full bg-[#47ad78]"/>
                </div>)}
              </div>
              <div className="mt-4 flex items-center justify-between rounded-xl bg-[#fff8e8] px-4 py-3 text-xs text-[#866c36]"><span>Availability can change</span><span className="font-bold">Sample only</span></div>
            </div>
            <div className="absolute -bottom-7 -left-8 hidden rounded-2xl border border-[#e3eee6] bg-white p-4 shadow-xl sm:block"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#eaf6ee] text-[#16835d]"><BadgeCheck size={20}/></span><span><strong className="block text-sm">Clear store details</strong><small className="text-xs text-[#82948b]">Licence & pharmacist info</small></span></div></div>
          </div>
        </div>
      </section>

      <section className="container -mt-1 grid gap-3 py-6 sm:grid-cols-3">
        {[{icon:MapPin,label:"Licensed premises",value:"Agra, Uttar Pradesh"},{icon:Clock3,label:"Store hours",value:"Mon – Sun · 9 AM – 9 PM"},{icon:Phone,label:"Call the pharmacy",value:"+91 98765 43210"}].map(x=><div key={x.label} className="surface flex items-center gap-4 p-5"><span className="grid size-11 place-items-center rounded-xl bg-[#edf7f0] text-[#16835d]"><x.icon size={19}/></span><span><small className="block text-xs text-[#83958b]">{x.label}</small><strong className="mt-1 block text-sm">{x.value}</strong></span></div>)}
      </section>

      <section id="medicines" className="container py-20">
        <div className="flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">Medicine directory</p><h2 className="mt-3 text-3xl font-semibold tracking-tight">Check before you visit.</h2><p className="mt-2 text-sm text-[#71847a]">A simple view of the pharmacy's published catalogue.</p></div><span className="rounded-full bg-[#fff5dc] px-4 py-2 text-xs font-bold text-[#8c7137]">Illustrative sample data</span></div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">{medicines.map(m=><article key={m.name} className="surface p-6 transition hover:-translate-y-1 hover:shadow-xl"><div className="flex items-center justify-between"><span className="rounded-full bg-[#eff7f1] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#39805c]">{m.category}</span><Pill size={19} className="text-[#16835d]"/></div><h3 className="mt-6 text-lg font-bold">{m.name}</h3><p className="mt-1 text-sm text-[#7a8e83]">{m.detail}</p><div className="mt-6 border-t border-[#edf2ee] pt-4 text-xs text-[#6e8177]">{m.status}</div></article>)}</div>
        <p className="mt-5 text-xs leading-6 text-[#87958d]">Demo disclaimer: all medicine names and availability shown here are illustrative only. This demo is not a live inventory, prescription service or offer to sell medicines.</p>
      </section>

      <section id="about" className="bg-white py-20">
        <div className="container grid gap-12 lg:grid-cols-2">
          <div><p className="eyebrow">About the pharmacy</p><h2 className="mt-3 max-w-lg text-3xl font-semibold tracking-tight">A trusted local store, with information made easy to find.</h2><p className="mt-5 max-w-lg text-sm leading-7 text-[#71847a]">This section is configured for each pharmacy owner. Publish the exact firm name, licence holder and licensed premises details after verification against the current records.</p><div className="mt-7 space-y-3">{["Pharmacy name as recorded on licence","Drug licence number(s) and licence holder","Complete licensed premises address"].map(t=><div key={t} className="flex items-center gap-3 text-sm font-semibold"><BadgeCheck size={17} className="text-[#16835d}"/>{t}</div>)}</div></div>
          <div id="pharmacist" className="surface flex flex-col justify-center bg-[#f7fbf8] p-8 sm:p-10"><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#16835d]"><Stethoscope size={16}/> Appointed pharmacist</div><div className="mt-6 flex items-center gap-5"><div className="grid size-20 place-items-center rounded-full bg-[#e0efe5] text-[#16835d]"><Stethoscope size={34}/></div><div><h3 className="text-xl font-bold">Pharmacist details</h3><p className="mt-1 text-sm text-[#71847a]">Name and registration number to be configured</p></div></div><div className="mt-7 rounded-xl border border-[#e1ebe4] bg-white p-4 text-sm text-[#65796e]">The live client site will display the verified appointed pharmacist's photograph, name and registration number.</div></div>
        </div>
      </section>

      <section className="container py-20"><div className="grid gap-5 md:grid-cols-3">{services.map(s=><div key={s.title} className="surface p-6"><span className="grid size-12 place-items-center rounded-2xl bg-[#eaf6ee] text-[#16835d]"><s.icon size={22}/></span><h3 className="mt-5 font-bold">{s.title}</h3><p className="mt-2 text-sm leading-6 text-[#71847a]">{s.copy}</p></div>)}</div></section>

      <section id="contact" className="bg-[#173d32] py-16 text-white"><div className="container flex flex-col justify-between gap-8 md:flex-row md:items-center"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#9bd5b2]">Visit the pharmacy</p><h2 className="mt-3 text-3xl font-semibold">Need directions or have a question?</h2><p className="mt-3 max-w-xl text-sm leading-7 text-white/65">Contact details and map links are configured separately for every pharmacy client.</p></div><a href="tel:+919876543210" className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-white px-6 py-3.5 text-sm font-bold text-[#173d32]"> <Phone size={17}/> Call pharmacy</a></div></section>
      <footer className="bg-[#102e26] py-6 text-xs text-white/55"><div className="container flex flex-wrap justify-between gap-3"><span>© 2026 Aarogya Pharmacy · Demo template</span><span>Information only · Not a government website</span></div></footer>
    </main>
  );
}
