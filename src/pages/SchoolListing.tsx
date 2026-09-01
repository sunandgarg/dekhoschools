import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { SchoolPage } from "@/components/schools/SchoolShell";
import { SchoolCard } from "@/components/schools/SchoolCard";
import { boards, getCity } from "@/data/schools";
import { useSchoolDirectory } from "@/hooks/useSchoolDirectory";
import { SEO } from "@/components/SEO";

export default function SchoolListing() {
  const { citySlug } = useParams<{ citySlug?: string }>();
  const city = getCity(citySlug);
  const { schools: citySchools, loading, error, hasImportedDirectory } = useSchoolDirectory(city);
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(25);
  const query = params.get("q") || "";
  const board = params.get("board") || "";
  const locality = params.get("locality") || "";
  const type = params.get("type") || "";
  const sort = params.get("sort") || "relevance";
  const feeFilter = params.get("fee") || "";
  const maxFee = Number(feeFilter || 50000);
  const admissionOpen = params.get("admission") === "open";
  const grade = params.get("grade") || "";

  useEffect(() => { document.title = `Best Schools in ${city.name} with Fees 2026-27 | DekhoSchools`; }, [city.name]);
  useEffect(() => { setVisibleCount(25); }, [query, board, locality, type, sort, maxFee, feeFilter, admissionOpen, grade, city.slug]);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next);
  };

  const results = useMemo(() => {
    const q = query.toLowerCase();
    const filtered = citySchools.filter(school =>
      (!q || `${school.name} ${school.locality} ${school.board}`.toLowerCase().includes(q)) &&
      (!board || school.board === board) &&
      (!locality || school.locality === locality || school.locality.includes(locality) || locality.includes(school.locality)) &&
      (!type || school.type === type) &&
      (!grade || supportsGrade(school.classes, grade)) &&
      (!admissionOpen || school.admissionOpen) &&
      (!feeFilter || !school.monthlyFee || school.monthlyFee <= maxFee),
    );
    return [...filtered].sort((a, b) => sort === "fee-low"
      ? (a.monthlyFee || Number.MAX_SAFE_INTEGER) - (b.monthlyFee || Number.MAX_SAFE_INTEGER)
      : sort === "rating"
        ? (b.interestCount || b.reviews) - (a.interestCount || a.reviews)
        : Number(b.admissionOpen) - Number(a.admissionOpen) || (b.interestCount || 0) - (a.interestCount || 0));
  }, [query, board, locality, type, sort, maxFee, feeFilter, admissionOpen, grade, citySchools]);

  return <SchoolPage><SEO title={`Best Schools in ${city.name} with Fees 2026-27 | DekhoSchools`} description={`Browse schools in ${city.name}. Compare boards, school formats, classes, published fees and admission status.`} canonical={`/${city.slug}/schools`} jsonLd={{ "@context": "https://schema.org", "@type": "CollectionPage", name: `Schools in ${city.name}`, description: `School directory for ${city.name}`, url: `https://dekhocampus.com/${city.slug}/schools` }} /><main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
    <nav className="text-sm font-semibold text-slate-500">Home <span className="mx-2">/</span> {city.name} <span className="mx-2">/</span> Schools</nav>
    <div className="mt-6 overflow-hidden rounded-3xl bg-[#10243f] p-6 shadow-[0_18px_50px_rgba(16,36,63,.16)] sm:flex sm:items-center sm:justify-between sm:gap-8"><div><p className="text-xs font-extrabold uppercase tracking-[.14em] text-orange-300">Explore with clarity</p><h1 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">Schools in {city.name}</h1><p className="mt-2 text-sm text-slate-300">Compare school format, board, classes, published fees and admission status.</p>{hasImportedDirectory && <p className="mt-2 text-xs font-bold text-emerald-300">Full city directory ready · {city.schoolCount.toLocaleString("en-IN")} schools</p>}</div><label className="mt-5 flex h-14 min-w-0 items-center gap-3 rounded-xl bg-white px-4 shadow-lg ring-1 ring-white/20 focus-within:ring-4 focus-within:ring-orange-300/30 sm:mt-0 sm:w-[420px]"><Search className="h-5 w-5 text-slate-400" /><input value={query} onChange={event => update("q", event.target.value)} className="min-w-0 flex-1 outline-none" placeholder="School name or locality" /></label></div>
    <div className="mt-8 flex gap-7">
      <aside className={`${filtersOpen ? "fixed inset-0 z-50 overflow-auto bg-white p-5" : "hidden"} w-72 shrink-0 lg:sticky lg:top-24 lg:block lg:self-start lg:bg-transparent lg:p-0`}><div className="flex items-center justify-between"><div><p className="text-xs font-extrabold uppercase tracking-wider text-[#d94e20]">Narrow your options</p><h2 className="mt-1 text-xl font-black text-[#10243f]">Filters</h2></div><button className="lg:hidden" onClick={() => setFiltersOpen(false)}><X /></button></div><div className="mt-5 space-y-4"><FilterSelect title="Class" value={grade} values={["Nursery", "LKG", "UKG", "Class 1", "Class 6", "Class 10", "Class 12"]} onChange={value => update("grade", value)} /><FilterSelect title="Board" value={board} values={boards} onChange={value => update("board", value)} /><FilterSelect title="Locality" value={locality} values={city.localities} onChange={value => update("locality", value)} /><FilterSelect title="School type" value={type} values={["Day School", "Boarding School", "Day Boarding School", "Play School"]} onChange={value => update("type", value)} /><div className="rounded-2xl border bg-white p-5"><div className="flex justify-between text-sm font-extrabold"><span>Monthly fee</span><span className="text-[#d94e20]">{feeFilter ? `Up to ₹${maxFee.toLocaleString("en-IN")}` : "Any fee"}</span></div><input type="range" min="4000" max="50000" step="1000" value={maxFee} onChange={event => update("fee", event.target.value)} className="mt-5 w-full accent-[#ed5d2b]" /></div><label className="flex items-center gap-3 rounded-2xl border bg-white p-5 text-sm font-bold"><input type="checkbox" checked={admissionOpen} onChange={event => update("admission", event.target.checked ? "open" : "")} className="h-4 w-4 accent-[#ed5d2b]" /> Admissions open only</label><button onClick={() => setParams({})} className="w-full rounded-xl border px-4 py-3 text-sm font-extrabold text-slate-600 transition hover:border-orange-300 hover:bg-orange-50 hover:text-[#d94e20]">Clear all filters</button></div></aside>
      <section className="min-w-0 flex-1"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><strong className="text-xl">{loading ? "Loading schools..." : `${results.length.toLocaleString("en-IN")} schools`}</strong>{!loading && <span className="ml-2 text-sm text-slate-500">match your search</span>}</div><div className="flex gap-2"><button onClick={() => setFiltersOpen(true)} className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm font-bold lg:hidden"><SlidersHorizontal className="h-4 w-4" /> Filters</button><select value={sort} onChange={event => update("sort", event.target.value)} className="rounded-xl border bg-white px-3 py-2.5 text-sm font-bold outline-none"><option value="relevance">Sort: Relevance</option><option value="fee-low">Fees: Low to high</option><option value="rating">Most popular</option></select></div></div>{error && <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-bold text-red-700">{error}. Refresh the page to try again.</div>}<div className="space-y-5">{results.slice(0, visibleCount).map(school => <SchoolCard key={school.slug} school={school} />)}{!loading && !results.length && <div className="rounded-2xl border bg-white p-12 text-center"><h2 className="text-2xl font-black">{city.directoryReady ? "No exact matches" : "This city directory is being prepared"}</h2><p className="mt-2 text-slate-500">{city.directoryReady ? "Try another locality or clear a filter." : "The city and locality guides are available now. Verified school records will appear here as each area is completed."}</p></div>}{visibleCount < results.length && <button onClick={() => setVisibleCount(count => count + 25)} className="mx-auto block rounded-xl border border-[#ed5d2b] bg-white px-7 py-3 text-sm font-extrabold text-[#ed5d2b] hover:bg-orange-50">Load 25 more schools</button>}</div></section>
    </div>
  </main></SchoolPage>;
}

function FilterSelect({ title, value, values, onChange }: { title: string; value: string; values: string[]; onChange: (value: string) => void }) {
  const allLabel = title === "Class" ? "All classes" : title === "Locality" ? "All localities" : `All ${title.toLowerCase()}s`;
  return <div className="rounded-2xl border bg-white p-5"><label className="text-sm font-extrabold">{title}</label><select value={value} onChange={event => onChange(event.target.value)} className="mt-3 w-full rounded-xl border bg-slate-50 px-3 py-3 text-sm outline-none"><option value="">{allLabel}</option>{values.map(item => <option key={item}>{item}</option>)}</select></div>;
}

function supportsGrade(classes: string, grade: string) {
  if (grade === "Nursery") return /Nursery|Play Group|Pre-School/i.test(classes);
  if (grade === "LKG" || grade === "UKG") return /LKG|UKG|Nursery|Pre-Nursery|Pre-Primary/i.test(classes);
  const requested = Number(grade.replace("Class ", ""));
  const max = Number(classes.match(/Class (\d+)/i)?.[1] || 0);
  return Number.isNaN(requested) || requested <= max;
}
