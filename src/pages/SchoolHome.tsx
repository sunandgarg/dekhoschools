import { FormEvent, useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  Baby,
  BookOpenCheck,
  Building2,
  Bus,
  ChevronDown,
  ChevronUp,
  Eye,
  GraduationCap,
  MapPin,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { SchoolCard } from "@/components/schools/SchoolCard";
import { SchoolPage } from "@/components/schools/SchoolShell";
import { boards, getCity, getSchoolsForCity } from "@/data/schools";
import { cityHomepageDiscovery, type FeaturedSchool } from "@/data/cityHomepageDiscovery";
import studentsHero from "@/assets/north-indian-students-group.jpg";

const schoolCategories = [
  { title: "Day School", description: "Full-day learning close to home", icon: Building2, color: "bg-blue-50 text-blue-700" },
  { title: "Boarding School", description: "Residential learning and campus life", icon: GraduationCap, color: "bg-violet-50 text-violet-700" },
  { title: "Day Boarding School", description: "Academics, activities and extended care", icon: Bus, color: "bg-amber-50 text-amber-700" },
  { title: "Play School", description: "A happy first step into learning", icon: Baby, color: "bg-pink-50 text-pink-700" },
] as const;

const grades = ["Play Group", "Pre-Nursery", "Nursery", "LKG", "UKG", "Class 1", "Class 5", "Class 8", "Class 10", "Class 12"];

export default function SchoolHome() {
  const navigate = useNavigate();
  const { citySlug } = useParams<{ citySlug?: string }>();
  const city = getCity(citySlug);
  const citySchools = useMemo(() => getSchoolsForCity(city), [city]);
  const discovery = cityHomepageDiscovery[city.slug] ?? { popularAreas: [], popularLocalities: [], mostViewedSchools: [] };
  const cityBase = `/${city.slug}`;
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<(typeof schoolCategories)[number]["title"]>("Day School");
  const [showAllLocalities, setShowAllLocalities] = useState(false);

  useEffect(() => {
    document.title = `School Admission in ${city.name} | DekhoSchools`;
    setShowAllLocalities(false);
  }, [city.name]);

  const fallbackMostViewedSchools = useMemo(() => [...citySchools].sort((a, b) => b.reviews - a.reviews).slice(0, 4), [citySchools]);
  const popularAreas = discovery.popularAreas.length ? discovery.popularAreas : city.localities.slice(0, 8);
  const popularLocalities = discovery.popularLocalities;
  const locationCount = city.localities.length || popularAreas.length + popularLocalities.length;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    navigate(`${cityBase}/schools?q=${encodeURIComponent(query)}&type=${encodeURIComponent(kind)}`);
  };

  return (
    <SchoolPage>
      <main>
        <section className="relative isolate overflow-hidden bg-[#fff7f1]">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_75%_30%,rgba(237,93,43,.18),transparent_28%),radial-gradient(circle_at_15%_70%,rgba(37,99,235,.12),transparent_28%)]" />
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.15fr_.85fr] lg:px-8">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#d94e20]"><Sparkles className="h-4 w-4" /> {city.name}'s trusted school guide</span>
              <h1 className="mt-6 max-w-3xl text-4xl font-black leading-[1.05] tracking-tight text-[#10243f] sm:text-6xl">Find a school where your child will <span className="text-[#ed5d2b]">love to learn.</span></h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">Explore schools by category, board and locality. Compare fees and facilities, then keep every admission deadline in one place.</p>
              <form onSubmit={submit} className="mt-8 max-w-3xl overflow-hidden rounded-2xl bg-white shadow-[0_20px_60px_rgba(16,36,63,.15)]">
                <div className="flex overflow-x-auto border-b px-2 pt-2">
                  {schoolCategories.map(category => (
                    <button type="button" onClick={() => setKind(category.title)} key={category.title} className={`shrink-0 px-4 py-3 text-sm font-extrabold ${kind === category.title ? "border-b-2 border-[#ed5d2b] text-[#ed5d2b]" : "text-slate-500"}`}>{category.title}</button>
                  ))}
                </div>
                <div className="flex flex-col gap-3 p-3 sm:flex-row">
                  <label className="flex flex-1 items-center gap-3 rounded-xl bg-slate-50 px-4"><Search className="h-5 w-5 text-slate-400" /><input value={query} onChange={event => setQuery(event.target.value)} className="h-14 min-w-0 flex-1 bg-transparent outline-none" placeholder="Search by school or locality" /></label>
                  <button className="h-14 rounded-xl bg-[#ed5d2b] px-7 font-extrabold text-white shadow-lg shadow-orange-200 hover:bg-[#d94e20]">Search schools</button>
                </div>
              </form>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold text-slate-600"><span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Verified information</span><span className="flex items-center gap-2"><BookOpenCheck className="h-4 w-4 text-blue-600" /> {city.schoolCount.toLocaleString("en-IN")} schools</span><span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-[#ed5d2b]" /> {locationCount.toLocaleString("en-IN")} locations</span></div>
            </div>
            <div className="relative hidden lg:block">
              <div className="absolute -left-10 top-10 z-10 rounded-2xl bg-white p-4 shadow-xl"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50"><ShieldCheck className="text-emerald-600" /></span><div><strong className="block text-sm">Detailed profiles</strong><span className="text-xs text-slate-500">School information</span></div></div></div>
              <img src={studentsHero} alt="Students enjoying school" className="h-[510px] w-full rounded-[2.5rem] object-cover shadow-2xl" />
              <div className="absolute -bottom-5 right-6 rounded-2xl bg-[#10243f] p-5 text-white shadow-xl"><strong className="text-3xl">{city.schoolCount.toLocaleString("en-IN")}</strong><span className="mt-1 block text-xs text-slate-300">schools to explore</span></div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Find the right format" title="Explore four school categories" action={<Link to={`${cityBase}/schools`} className="flex items-center gap-1 text-sm font-extrabold text-[#ed5d2b]">View all schools <ArrowRight className="h-4 w-4" /></Link>} />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {schoolCategories.map(category => <Link key={category.title} to={`${cityBase}/schools?type=${encodeURIComponent(category.title)}`} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-orange-200 hover:shadow-lg"><span className={`grid h-12 w-12 place-items-center rounded-2xl ${category.color}`}><category.icon /></span><h3 className="mt-5 text-lg font-extrabold">{category.title}</h3><p className="mt-1 min-h-10 text-sm text-slate-500">{category.description}</p><span className="mt-5 flex items-center gap-1 text-sm font-extrabold text-[#ed5d2b]">Explore in {city.name}<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span></Link>)}
          </div>
        </section>

        <section id="popular-localities" className="bg-white py-16 scroll-mt-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="Search near home" title={`Popular areas and localities in ${city.name}`} />
            {popularAreas.length || popularLocalities.length || city.localities.length ? (
              <>
                <div className="mt-8 grid gap-6 lg:grid-cols-2">
                  <LocationGroup title="Popular areas" items={popularAreas} citySlug={city.slug} icon={<MapPin className="h-5 w-5 text-[#ed5d2b]" />} />
                  <LocationGroup title="Popular localities" items={popularLocalities} citySlug={city.slug} icon={<Building2 className="h-5 w-5 text-blue-600" />} emptyText={`A separate popular-locality list is not available for ${city.name} yet.`} />
                </div>
                {showAllLocalities && <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-6"><h3 className="text-xl font-black text-[#10243f]">All localities in {city.name}</h3><div className="mt-5 flex flex-wrap gap-2">{city.localities.map(locality => <LocalityLink key={locality} citySlug={city.slug} locality={locality} />)}</div></div>}
                {city.localities.length > 0 && <button onClick={() => setShowAllLocalities(value => !value)} className="mx-auto mt-7 flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-extrabold text-slate-700 hover:border-orange-300 hover:text-[#ed5d2b]">{showAllLocalities ? "Hide all localities" : `View all ${city.localities.length.toLocaleString("en-IN")} localities`}{showAllLocalities ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}</button>}
              </>
            ) : <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center"><MapPin className="mx-auto h-9 w-9 text-slate-400" /><h3 className="mt-4 text-xl font-black text-[#10243f]">Locality information is being verified</h3><p className="mx-auto mt-2 max-w-xl text-slate-500">Area and locality links are not available for {city.name} yet. Browse all schools while this city data is completed.</p><Link to={`${cityBase}/schools`} className="mt-5 inline-flex items-center gap-2 font-extrabold text-[#ed5d2b]">View schools in {city.name}<ArrowRight className="h-4 w-4" /></Link></div>}
          </div>
        </section>

        <section id="school-tools" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Choose a curriculum" title={`Schools by board in ${city.name}`} action={<Link to={`${cityBase}/schools`} className="flex items-center gap-1 text-sm font-extrabold text-[#ed5d2b]">Browse all <ArrowRight className="h-4 w-4" /></Link>} />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {boards.map((board, index) => <Link key={board} to={`${cityBase}/schools?board=${encodeURIComponent(board)}`} className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-orange-200 hover:shadow-lg"><span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl font-black ${index % 3 === 0 ? "bg-orange-50 text-[#ed5d2b]" : index % 3 === 1 ? "bg-blue-50 text-blue-700" : "bg-emerald-50 text-emerald-700"}`}>{board.slice(0, 2)}</span><span><strong className="block text-base text-[#10243f]">{board} schools</strong><small className="text-slate-500">Explore in {city.name}</small></span><ArrowRight className="ml-auto h-4 w-4 text-slate-300 transition group-hover:translate-x-1 group-hover:text-[#ed5d2b]" /></Link>)}
          </div>
        </section>

        <section id="most-viewed-schools" className="bg-white py-16 scroll-mt-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="What parents are viewing" title={`Most viewed schools in ${city.name}`} action={<Link to={`${cityBase}/schools?sort=rating`} className="flex items-center gap-1 text-sm font-extrabold text-[#ed5d2b]">See all schools <ArrowRight className="h-4 w-4" /></Link>} />
            <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-slate-500"><Eye className="h-4 w-4" /> Based on parent interest in this city</div>
            {discovery.mostViewedSchools.length ? <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{discovery.mostViewedSchools.slice(0, 4).map(school => <FeaturedSchoolCard key={school.slug} school={school} cityName={city.name} citySlug={city.slug} />)}</div> : <div className="mt-8 grid gap-6 lg:grid-cols-2">{fallbackMostViewedSchools.map(school => <SchoolCard key={school.slug} school={school} compact />)}</div>}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid overflow-hidden rounded-[2rem] bg-[#10243f] lg:grid-cols-[1fr_.7fr]">
            <div className="p-8 sm:p-12"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-orange-300"><SlidersHorizontal /></span><h2 className="mt-6 text-3xl font-black text-white">Compare schools side by side</h2><p className="mt-3 max-w-xl leading-7 text-slate-300">Compare fees, boards, classes, facilities and parent ratings. Shortlist the strongest choices for your child in {city.name}.</p><Link to={`${cityBase}/schools/compare`} className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#ed5d2b] px-6 py-3 font-extrabold text-white hover:bg-[#d94e20]">Compare schools <ArrowRight className="h-4 w-4" /></Link></div>
            <div className="relative min-h-72 bg-[radial-gradient(circle_at_center,rgba(237,93,43,.35),transparent_60%)] p-8"><div className="absolute inset-8 rotate-3 rounded-2xl bg-white/10" /><div className="absolute inset-12 -rotate-2 rounded-2xl border border-white/20 bg-white/10 backdrop-blur"><div className="grid h-full place-items-center text-center text-white"><div><GraduationCap className="mx-auto h-16 w-16 text-orange-300" /><strong className="mt-4 block text-2xl">Your perfect match</strong><span className="text-slate-300">is a few comparisons away</span></div></div></div></div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pb-8 pt-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="More ways to discover" title={`Find schools for every need in ${city.name}`} />
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <ExploreGroup title="Schools by class" citySlug={city.slug} parameter="grade" items={grades} />
            <ExploreGroup title="Schools by category" citySlug={city.slug} parameter="type" items={schoolCategories.map(category => category.title)} />
            <ExploreGroup title="Admission and preferences" citySlug={city.slug} parameter="category" items={["Admissions open", "Private Schools", "English Medium Schools", "Co-ed Schools", "Girls Schools", "Boys Schools"]} />
          </div>
        </section>
      </main>
    </SchoolPage>
  );
}

function SectionHeading({ eyebrow, title, action }: { eyebrow: string; title: string; action?: ReactNode }) {
  return <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-extrabold uppercase tracking-wider text-[#ed5d2b]">{eyebrow}</p><h2 className="mt-2 text-3xl font-black text-[#10243f]">{title}</h2></div>{action}</div>;
}

function LocationGroup({ title, items, citySlug, icon, emptyText }: { title: string; items: string[]; citySlug: string; icon: ReactNode; emptyText?: string }) {
  return <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-slate-50">{icon}</span><div><h3 className="text-xl font-black text-[#10243f]">{title}</h3><p className="text-sm text-slate-500">Find schools around your preferred neighbourhood</p></div></div><div className="mt-5 flex flex-wrap gap-2">{items.length ? items.map(locality => <LocalityLink key={locality} citySlug={citySlug} locality={locality} />) : <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">{emptyText}</p>}</div></div>;
}

function LocalityLink({ citySlug, locality }: { citySlug: string; locality: string }) {
  return <Link to={`/${citySlug}/schools?locality=${encodeURIComponent(locality)}`} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 hover:border-orange-300 hover:bg-orange-50 hover:text-[#ed5d2b]">{locality}</Link>;
}

function FeaturedSchoolCard({ school, cityName, citySlug }: { school: FeaturedSchool; cityName: string; citySlug: string }) {
  const withoutCity = school.name.endsWith(`, ${cityName}`) ? school.name.slice(0, -(cityName.length + 2)) : school.name;
  const [name, ...locationParts] = withoutCity.split(", ");
  const location = locationParts.join(", ") || cityName;
  const detailPath = citySlug === "delhi" ? `/${citySlug}/school/${school.slug}` : `/${citySlug}/schools`;
  return <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-xl"><div className="relative h-44 overflow-hidden bg-slate-100"><img src={school.image} onError={event => { event.currentTarget.src = studentsHero; }} alt={`${name} campus`} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /><span className="absolute left-3 top-3 rounded-full bg-[#10243f]/90 px-3 py-1 text-xs font-extrabold text-white">Most viewed</span></div><div className="p-5"><h3 className="text-lg font-black leading-snug text-[#10243f]">{name}</h3><p className="mt-2 flex items-start gap-1.5 text-sm text-slate-500"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#ed5d2b]" /> {location}, {cityName}</p><Link to={detailPath} className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#ed5d2b]">View school <ArrowRight className="h-4 w-4" /></Link></div></article>;
}

function ExploreGroup({ title, citySlug, parameter, items }: { title: string; citySlug: string; parameter: string; items: readonly string[] }) {
  return <div className="rounded-2xl border bg-white p-5"><h3 className="text-lg font-black text-[#10243f]">{title}</h3><div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">{items.map(item => <Link key={item} to={`/${citySlug}/schools?${parameter}=${encodeURIComponent(item)}`} className="flex items-center justify-between text-sm font-semibold text-slate-600 hover:text-[#ed5d2b]"><span>{item}</span><ArrowRight className="h-3.5 w-3.5" /></Link>)}</div></div>;
}
