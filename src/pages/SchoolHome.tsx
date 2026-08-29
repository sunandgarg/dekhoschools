import { FormEvent, useEffect, useState } from "react";
import { useNavigate, Link, useParams } from "react-router-dom";
import { ArrowRight, Baby, BookOpenCheck, Building2, Bus, GraduationCap, MapPin, Search, ShieldCheck, SlidersHorizontal, Sparkles, Star } from "lucide-react";
import { SchoolPage } from "@/components/schools/SchoolShell";
import { SchoolCard } from "@/components/schools/SchoolCard";
import { boards, getCity, getSchoolsForCity } from "@/data/schools";

const discovery = [
  { title: "Day schools", subtitle: "632 schools", icon: Building2, color: "bg-blue-50 text-blue-700", href: "/schools?type=Day%20School" },
  { title: "Play schools", subtitle: "186 schools", icon: Baby, color: "bg-pink-50 text-pink-700", href: "/schools?type=Play%20School" },
  { title: "Day boarding", subtitle: "74 schools", icon: Bus, color: "bg-amber-50 text-amber-700", href: "/schools?type=Day%20Boarding" },
  { title: "Top rated", subtitle: "Parent favourites", icon: Star, color: "bg-emerald-50 text-emerald-700", href: "/schools?sort=rating" },
];

export default function SchoolHome() {
  const navigate = useNavigate();
  const { citySlug } = useParams<{ citySlug?: string }>();
  const city = getCity(citySlug);
  const citySchools = getSchoolsForCity(city);
  const cityBase = `/${city.slug}`;
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("Day School");
  useEffect(() => { document.title = `School Admission in ${city.name} | DekhoSchools`; }, [city.name]);
  const submit = (event: FormEvent) => { event.preventDefault(); navigate(`${cityBase}/schools?q=${encodeURIComponent(query)}&type=${encodeURIComponent(kind)}`); };

  return (
    <SchoolPage>
      <main>
        <section className="relative isolate overflow-hidden bg-[#fff7f1]">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_75%_30%,rgba(237,93,43,.18),transparent_28%),radial-gradient(circle_at_15%_70%,rgba(37,99,235,.12),transparent_28%)]" />
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.15fr_.85fr] lg:px-8">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#d94e20]"><Sparkles className="h-4 w-4" /> {city.name}'s trusted school guide</span>
              <h1 className="mt-6 max-w-3xl text-4xl font-black leading-[1.05] tracking-tight text-[#10243f] sm:text-6xl">Find a school where your child will <span className="text-[#ed5d2b]">love to learn.</span></h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">Explore verified schools, compare fees and facilities, and keep every admission deadline in one place.</p>
              <form onSubmit={submit} className="mt-8 max-w-3xl overflow-hidden rounded-2xl bg-white shadow-[0_20px_60px_rgba(16,36,63,.15)]">
                <div className="flex border-b px-2 pt-2">
                  {["Day School", "Play School", "Day Boarding"].map(tab => <button type="button" onClick={() => setKind(tab)} key={tab} className={`px-4 py-3 text-sm font-extrabold ${kind === tab ? "border-b-2 border-[#ed5d2b] text-[#ed5d2b]" : "text-slate-500"}`}>{tab}</button>)}
                </div>
                <div className="flex flex-col gap-3 p-3 sm:flex-row">
                  <label className="flex flex-1 items-center gap-3 rounded-xl bg-slate-50 px-4"><Search className="h-5 w-5 text-slate-400" /><input value={query} onChange={e => setQuery(e.target.value)} className="h-14 min-w-0 flex-1 bg-transparent outline-none" placeholder="Search by school or locality" /></label>
                  <button className="h-14 rounded-xl bg-[#ed5d2b] px-7 font-extrabold text-white shadow-lg shadow-orange-200 hover:bg-[#d94e20]">Search schools</button>
                </div>
              </form>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold text-slate-600"><span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Verified information</span><span className="flex items-center gap-2"><BookOpenCheck className="h-4 w-4 text-blue-600" /> {city.schoolCount.toLocaleString("en-IN")} schools</span></div>
            </div>
            <div className="relative hidden lg:block">
              <div className="absolute -left-10 top-10 z-10 rounded-2xl bg-white p-4 shadow-xl"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50"><ShieldCheck className="text-emerald-600" /></span><div><strong className="block text-sm">100% verified</strong><span className="text-xs text-slate-500">School information</span></div></div></div>
              <img src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1000&q=85" alt="Students enjoying school" className="h-[510px] w-full rounded-[2.5rem] object-cover shadow-2xl" />
              <div className="absolute -bottom-5 right-6 rounded-2xl bg-[#10243f] p-5 text-white shadow-xl"><strong className="text-3xl">4.8</strong><div className="mt-1 flex gap-0.5 text-amber-400">★★★★★</div><span className="text-xs text-slate-300">Average parent rating</span></div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between"><div><p className="text-sm font-extrabold uppercase tracking-wider text-[#ed5d2b]">Start exploring</p><h2 className="mt-2 text-3xl font-black text-[#10243f]">What are you looking for?</h2></div><Link to={`${cityBase}/schools`} className="hidden items-center gap-1 text-sm font-extrabold text-[#ed5d2b] sm:flex">View all schools <ArrowRight className="h-4 w-4" /></Link></div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{discovery.map(item => <Link key={item.title} to={`${cityBase}${item.href}`} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-orange-200 hover:shadow-lg"><span className={`grid h-12 w-12 place-items-center rounded-2xl ${item.color}`}><item.icon /></span><h3 className="mt-5 text-lg font-extrabold">{item.title}</h3><p className="mt-1 text-sm text-slate-500">{item.subtitle}</p><ArrowRight className="mt-5 h-5 w-5 text-slate-300 transition group-hover:translate-x-1 group-hover:text-[#ed5d2b]" /></Link>)}</div>
        </section>

        <section className="bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="flex items-end justify-between"><div><p className="text-sm font-extrabold uppercase tracking-wider text-[#ed5d2b]">Parent favourites</p><h2 className="mt-2 text-3xl font-black text-[#10243f]">Popular schools in {city.name}</h2></div><Link to={`${cityBase}/schools`} className="flex items-center gap-1 text-sm font-extrabold text-[#ed5d2b]">See all <ArrowRight className="h-4 w-4" /></Link></div><div className="mt-8 grid gap-6 lg:grid-cols-2">{citySchools.slice(0,4).map(school => <SchoolCard key={school.slug} school={school} compact />)}</div></div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid overflow-hidden rounded-[2rem] bg-[#10243f] lg:grid-cols-[1fr_.7fr]"><div className="p-8 sm:p-12"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-orange-300"><SlidersHorizontal /></span><h2 className="mt-6 text-3xl font-black text-white">Shortlist smarter, not harder.</h2><p className="mt-3 max-w-xl leading-7 text-slate-300">Compare fees, boards, facilities and parent ratings side by side. Save your favourites and never miss an admission update.</p><Link to={`${cityBase}/schools/compare`} className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#ed5d2b] px-6 py-3 font-extrabold text-white">Compare schools <ArrowRight className="h-4 w-4" /></Link></div><div className="relative min-h-72 bg-[radial-gradient(circle_at_center,rgba(237,93,43,.35),transparent_60%)] p-8"><div className="absolute inset-8 rotate-3 rounded-2xl bg-white/10" /><div className="absolute inset-12 -rotate-2 rounded-2xl border border-white/20 bg-white/10 backdrop-blur"><div className="grid h-full place-items-center text-center text-white"><div><GraduationCap className="mx-auto h-16 w-16 text-orange-300" /><strong className="mt-4 block text-2xl">Your perfect match</strong><span className="text-slate-300">is only a few comparisons away</span></div></div></div></div></div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8"><div className="grid gap-8 rounded-3xl border bg-white p-7 md:grid-cols-2"><Browse citySlug={city.slug} title="Browse by locality" items={city.localities} icon={<MapPin className="text-[#ed5d2b]" />} /><Browse citySlug={city.slug} title="Browse by board" items={boards} icon={<BookOpenCheck className="text-blue-600" />} /></div></section>
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"><div><p className="text-sm font-extrabold uppercase tracking-wider text-[#ed5d2b]">Explore options for you</p><h2 className="mt-2 text-3xl font-black text-[#10243f]">Every way to find schools in {city.name}</h2></div><div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4"><ExploreGroup title={`Class in ${city.name}`} citySlug={city.slug} parameter="grade" items={["Play Group","Pre-Nursery","Nursery","LKG","UKG","Class 1","Class 2","Class 3","Class 4","Class 5","Class 6","Class 7","Class 8","Class 9","Class 10","Class 11","Class 12"]}/><ExploreGroup title={`Board in ${city.name}`} citySlug={city.slug} parameter="board" items={["CBSE","ICSE","IB","IGCSE","State Board","Cambridge"]}/><ExploreGroup title="School format" citySlug={city.slug} parameter="type" items={["Play School","Boarding School","Day School","Day Boarding"]}/><ExploreGroup title="School type & medium" citySlug={city.slug} parameter="category" items={["Private Schools","Private Aided Schools","English Medium Schools","Hindi Medium Schools"]}/></div></section>
      </main>
    </SchoolPage>
  );
}

function Browse({ citySlug, title, items, icon }: { citySlug: string; title: string; items: string[]; icon: React.ReactNode }) { return <div><div className="flex items-center gap-2"><span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-50">{icon}</span><h3 className="text-xl font-black text-[#10243f]">{title}</h3></div><div className="mt-5 flex flex-wrap gap-2">{items.length ? items.map(item => <Link key={item} to={`/${citySlug}/schools?locality=${encodeURIComponent(item)}`} className="rounded-full border px-4 py-2 text-sm font-bold text-slate-600 hover:border-orange-300 hover:bg-orange-50 hover:text-[#ed5d2b]">{item}</Link>) : <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No area links are published for this city on the reference page.</p>}</div></div>; }
function ExploreGroup({ title, citySlug, parameter, items }: { title:string; citySlug:string; parameter:string; items:string[] }) { return <div className="rounded-2xl border bg-white p-5"><h3 className="text-lg font-black text-[#10243f]">{title}</h3><div className="mt-4 space-y-2.5">{items.map(item=><Link key={item} to={`/${citySlug}/schools?${parameter}=${encodeURIComponent(item)}`} className="flex items-center justify-between text-sm font-semibold text-slate-600 hover:text-[#ed5d2b]"><span>{item}</span><ArrowRight className="h-3.5 w-3.5"/></Link>)}</div></div>; }
