import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { SchoolPage } from "@/components/schools/SchoolShell";
import { SchoolCard } from "@/components/schools/SchoolCard";
import { boards, getCity, getSchoolsForCity } from "@/data/schools";

export default function SchoolListing() {
  const { citySlug } = useParams<{ citySlug?: string }>();
  const city = getCity(citySlug);
  const citySchools = getSchoolsForCity(city);
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const query = params.get("q") || "";
  const board = params.get("board") || "";
  const locality = params.get("locality") || "";
  const type = params.get("type") || "";
  const sort = params.get("sort") || "relevance";
  const maxFee = Number(params.get("fee") || 25000);
  const admissionOpen = params.get("admission") === "open";
  const grade = params.get("grade") || "";
  useEffect(() => { document.title = `Best Schools in ${city.name} with Fees 2026-27 | DekhoSchools`; }, [city.name]);

  const update = (key: string, value: string) => { const next = new URLSearchParams(params); value ? next.set(key, value) : next.delete(key); setParams(next); };
  const results = useMemo(() => {
    const q = query.toLowerCase();
    const filtered = citySchools.filter(s => (!q || `${s.name} ${s.locality} ${s.board}`.toLowerCase().includes(q)) && (!board || s.board === board) && (!locality || s.locality === locality) && (!type || s.type === type || (type === "Boarding School" && s.type === "Day Boarding")) && (!grade || supportsGrade(s.classes, grade)) && (!admissionOpen || s.admissionOpen) && s.monthlyFee <= maxFee);
    return [...filtered].sort((a,b) => sort === "fee-low" ? a.monthlyFee - b.monthlyFee : sort === "rating" ? b.rating - a.rating : Number(b.admissionOpen) - Number(a.admissionOpen));
  }, [query, board, locality, type, sort, maxFee, admissionOpen, grade, city.slug]);

  return <SchoolPage><main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
    <nav className="text-sm font-semibold text-slate-500">Home <span className="mx-2">/</span> {city.name} <span className="mx-2">/</span> Schools</nav>
    <div className="mt-6 rounded-2xl bg-[#10243f] p-5 sm:flex sm:items-center sm:justify-between sm:gap-6"><div><h1 className="text-2xl font-black text-white sm:text-3xl">Best schools in {city.name}</h1><p className="mt-1 text-sm text-slate-300">Compare {city.schoolCount.toLocaleString("en-IN")} schools, fees and admissions for 2026-27.</p></div><label className="mt-4 flex h-12 min-w-0 items-center gap-3 rounded-xl bg-white px-4 sm:mt-0 sm:w-[420px]"><Search className="h-5 w-5 text-slate-400" /><input value={query} onChange={e => update("q", e.target.value)} className="min-w-0 flex-1 outline-none" placeholder="Search schools or localities" /></label></div>
    <div className="mt-8 flex gap-7">
      <aside className={`${filtersOpen ? "fixed inset-0 z-50 overflow-auto bg-white p-5" : "hidden"} w-72 shrink-0 lg:static lg:block lg:bg-transparent lg:p-0`}><div className="flex items-center justify-between"><h2 className="text-xl font-black">Filters</h2><button className="lg:hidden" onClick={() => setFiltersOpen(false)}><X /></button></div><div className="mt-5 space-y-4"><FilterSelect title="Class" value={grade} values={["Nursery","LKG","UKG","Class 1","Class 6","Class 10","Class 12"]} onChange={v => update("grade",v)} /><FilterSelect title="Board" value={board} values={boards} onChange={v => update("board",v)} /><FilterSelect title="Locality" value={locality} values={city.localities} onChange={v => update("locality",v)} /><FilterSelect title="School type" value={type} values={["Day School","Day Boarding","Play School"]} onChange={v => update("type",v)} /><div className="rounded-2xl border bg-white p-5"><div className="flex justify-between text-sm font-extrabold"><span>Monthly fee</span><span className="text-[#ed5d2b]">Up to ₹{maxFee.toLocaleString("en-IN")}</span></div><input type="range" min="4000" max="25000" step="1000" value={maxFee} onChange={e => update("fee",e.target.value)} className="mt-5 w-full accent-[#ed5d2b]" /></div><label className="flex items-center gap-3 rounded-2xl border bg-white p-5 text-sm font-bold"><input type="checkbox" checked={params.get("admission") === "open"} onChange={e => update("admission", e.target.checked ? "open" : "")} className="h-4 w-4 accent-[#ed5d2b]" /> Admissions open only</label><button onClick={() => setParams({})} className="w-full rounded-xl border px-4 py-3 text-sm font-extrabold text-slate-600">Clear all filters</button></div></aside>
      <section className="min-w-0 flex-1"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><strong className="text-xl">{results.length} schools</strong><span className="ml-2 text-sm text-slate-500">match your search</span></div><div className="flex gap-2"><button onClick={() => setFiltersOpen(true)} className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm font-bold lg:hidden"><SlidersHorizontal className="h-4 w-4" /> Filters</button><select value={sort} onChange={e => update("sort",e.target.value)} className="rounded-xl border bg-white px-3 py-2.5 text-sm font-bold outline-none"><option value="relevance">Sort: Relevance</option><option value="fee-low">Fees: Low to high</option><option value="rating">Parent rating</option></select></div></div><div className="space-y-5">{results.map(school => <SchoolCard key={school.slug} school={school} />)}{!results.length && <div className="rounded-2xl border bg-white p-12 text-center"><h2 className="text-2xl font-black">No exact matches</h2><p className="mt-2 text-slate-500">Try another locality or clear a filter.</p></div>}</div></section>
    </div>
  </main></SchoolPage>;
}

function FilterSelect({ title, value, values, onChange }: { title:string; value:string; values:string[]; onChange:(value:string)=>void }) { return <div className="rounded-2xl border bg-white p-5"><label className="text-sm font-extrabold">{title}</label><select value={value} onChange={e => onChange(e.target.value)} className="mt-3 w-full rounded-xl border bg-slate-50 px-3 py-3 text-sm outline-none"><option value="">All {title.toLowerCase()}s</option>{values.map(v => <option key={v}>{v}</option>)}</select></div>; }
function supportsGrade(classes: string, grade: string) { if (grade === "Nursery") return /Nursery|Play Group/.test(classes); if (grade === "LKG" || grade === "UKG") return /LKG|UKG|Nursery|Pre-Nursery/.test(classes); const requested = Number(grade.replace("Class ", "")); const max = Number(classes.match(/Class (\d+)/)?.[1] || 0); return Number.isNaN(requested) || requested <= max; }
