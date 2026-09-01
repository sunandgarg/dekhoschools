import { type FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Building2, Check, MapPin, Search, ShieldCheck, Sparkles } from "lucide-react";
import { SchoolLogo } from "@/components/schools/SchoolShell";
import { cities } from "@/data/schools";
import familyHero from "@/assets/dekhoschools-family-hero.webp";
import { SEO } from "@/components/SEO";

export default function SchoolCities() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const matches = useMemo(() => cities.filter(city => `${city.name} ${city.state}`.toLowerCase().includes(query.toLowerCase())), [query]);

  useEffect(() => { document.title = "Find and Compare Schools Across India | DekhoSchools"; }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (matches[0]) navigate(`/${matches[0].slug}`);
  };

  return <div className="min-h-screen bg-[#f6f8fb] text-slate-950">
    <SEO title="Find and Compare Schools Across India | DekhoSchools" description="Explore school directories by city, compare boards, fees and facilities, and build a clearer admission shortlist." canonical="/" jsonLd={{ "@context": "https://schema.org", "@type": "CollectionPage", name: "School directories across India", description: "Explore schools by city, locality, board, fees and facilities.", url: "https://dekhocampus.com/" }} />
    <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"><SchoolLogo /><Link to="/delhi/schools" className="inline-flex items-center gap-2 rounded-full bg-[#10243f] px-4 py-2.5 text-sm font-extrabold text-white">Explore schools <ArrowRight className="h-4 w-4" /></Link></div></header>
    <main>
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-20"><img src={familyHero} alt="A family visiting a school campus" className="h-full w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-r from-[#10243f] via-[#10243f]/90 to-[#10243f]/35" /></div>
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="max-w-2xl text-white">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-extrabold uppercase tracking-[.14em] backdrop-blur"><Sparkles className="h-4 w-4 text-orange-300" /> A calmer way to choose a school</span>
            <h1 className="mt-6 text-4xl font-black leading-[1.04] tracking-[-.04em] sm:text-6xl">The right school can change how a child sees learning.</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-200">Begin with your city. We will help you discover, compare and shortlist schools with less noise and more clarity.</p>
            <form onSubmit={submit} className="mt-8 flex max-w-2xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl sm:flex-row">
              <label className="flex flex-1 items-center gap-3 rounded-xl bg-slate-50 px-4 text-slate-700 focus-within:ring-2 focus-within:ring-[#ed5d2b]"><Search className="h-5 w-5 text-slate-400" /><input value={query} onChange={event => setQuery(event.target.value)} className="h-14 min-w-0 flex-1 bg-transparent outline-none" placeholder="Enter your city" /></label>
              <button className="h-14 rounded-xl bg-[#ed5d2b] px-6 font-extrabold text-white transition hover:bg-[#d94e20]">Find schools near me</button>
            </form>
            <div className="mt-6 flex flex-wrap gap-5 text-sm font-bold text-slate-200"><span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-400" /> Clear school information</span><span className="flex items-center gap-2"><Building2 className="h-4 w-4 text-blue-300" /> {cities.length} cities</span><span className="flex items-center gap-2"><Check className="h-4 w-4 text-orange-300" /> Compare at your pace</span></div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-extrabold uppercase tracking-[.14em] text-[#d94e20]">Start close to home</p><h2 className="mt-2 text-3xl font-black tracking-tight text-[#10243f] sm:text-4xl">Explore schools by city</h2><p className="mt-3 text-slate-500">Choose your city to see formats, boards, neighbourhoods and popular schools.</p></div><span className="rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-500 shadow-sm">{matches.length} cities</span></div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{matches.map(city => <Link to={`/${city.slug}`} key={city.slug} className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,.04)] transition hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl"><div className="flex items-start justify-between"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-orange-50 text-[#d94e20]"><MapPin /></span><ArrowRight className="h-5 w-5 text-slate-300 transition group-hover:translate-x-1 group-hover:text-[#ed5d2b]" /></div><h3 className="mt-6 text-xl font-black text-[#10243f]">{city.name}</h3><p className="mt-1 text-sm text-slate-500">{city.state}</p><p className="mt-5 text-sm font-extrabold text-[#d94e20]">{city.directoryReady ? `${city.schoolCount.toLocaleString("en-IN")} schools to explore` : "City guide available · directory expanding"}</p></Link>)}</div>
        {!matches.length && <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center"><MapPin className="mx-auto h-8 w-8 text-slate-400" /><h3 className="mt-4 text-xl font-black text-[#10243f]">We could not find that city</h3><p className="mt-2 text-slate-500">Try a nearby major city or clear the search.</p></div>}
      </section>
    </main>
  </div>;
}
