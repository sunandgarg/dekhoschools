import { type FormEvent, useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  Baby,
  BadgeCheck,
  Building2,
  Bus,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  GraduationCap,
  Heart,
  ListChecks,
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
import familyHero from "@/assets/dekhoschools-family-hero.webp";
import schoolCampus from "@/assets/dekhoschools-school-campus.webp";
import { SEO } from "@/components/SEO";

const schoolCategories = [
  { title: "Day School", description: "A familiar daily rhythm, close to home", icon: Building2, style: "bg-sky-50 text-sky-700" },
  { title: "Boarding School", description: "Residential learning and campus life", icon: GraduationCap, style: "bg-violet-50 text-violet-700" },
  { title: "Day Boarding School", description: "Learning, activities and extended care", icon: Bus, style: "bg-amber-50 text-amber-700" },
  { title: "Play School", description: "A warm, playful first step into learning", icon: Baby, style: "bg-rose-50 text-rose-700" },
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
    const params = new URLSearchParams({ type: kind });
    if (query.trim()) params.set("q", query.trim());
    navigate(`${cityBase}/schools?${params.toString()}`);
  };

  return (
    <SchoolPage>
      <SEO title={`School Admission in ${city.name} | DekhoSchools`} description={`Explore schools in ${city.name} by locality, board, format and published fees. Compare options and organise your admission shortlist.`} canonical={`/${city.slug}`} jsonLd={{ "@context": "https://schema.org", "@type": "CollectionPage", name: `Schools in ${city.name}`, description: `Explore schools in ${city.name} by locality, board, format and fees.`, url: `https://dekhocampus.com/${city.slug}` }} />
      <main>
        <section className="relative isolate overflow-hidden bg-[#f6f8fb]">
          <div className="absolute inset-x-0 top-0 -z-10 h-96 bg-[radial-gradient(circle_at_15%_25%,rgba(237,93,43,.13),transparent_33%),radial-gradient(circle_at_80%_10%,rgba(30,64,175,.11),transparent_30%)]" />
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-12 sm:px-6 md:py-20 lg:grid-cols-[1.02fr_.98fr] lg:px-8">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-3 py-1.5 text-xs font-extrabold uppercase tracking-[.14em] text-[#d94e20] shadow-sm">
                <Sparkles className="h-4 w-4" /> A clearer school decision starts here
              </span>
              <h1 className="mt-6 max-w-3xl text-4xl font-black leading-[1.04] tracking-[-.04em] text-[#10243f] sm:text-6xl">
                Find the school that feels <span className="text-[#ed5d2b]">right for your child.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
                Explore {city.schoolCount.toLocaleString("en-IN")} schools across {city.name}. Compare the facts that matter, save strong options and decide without the overwhelm.
              </p>

              <form onSubmit={submit} className="mt-8 max-w-3xl overflow-hidden rounded-[1.35rem] border border-slate-200 bg-white shadow-[0_24px_70px_rgba(16,36,63,.13)]">
                <div className="flex overflow-x-auto border-b border-slate-100 px-2 pt-2" aria-label="School category">
                  {schoolCategories.map(category => (
                    <button
                      type="button"
                      onClick={() => setKind(category.title)}
                      key={category.title}
                      className={`shrink-0 rounded-t-xl px-4 py-3 text-sm font-extrabold transition ${kind === category.title ? "bg-orange-50 text-[#d94e20]" : "text-slate-500 hover:text-slate-800"}`}
                    >
                      {category.title}
                    </button>
                  ))}
                </div>
                <div className="flex flex-col gap-3 p-3 sm:flex-row">
                  <label className="flex flex-1 items-center gap-3 rounded-xl bg-slate-50 px-4 ring-1 ring-inset ring-slate-100 focus-within:ring-2 focus-within:ring-[#ed5d2b]">
                    <Search className="h-5 w-5 text-slate-400" />
                    <input value={query} onChange={event => setQuery(event.target.value)} className="h-14 min-w-0 flex-1 bg-transparent outline-none" placeholder="School name or locality" />
                  </label>
                  <button className="h-14 rounded-xl bg-[#ed5d2b] px-7 font-extrabold text-white shadow-lg shadow-orange-200 transition hover:-translate-y-0.5 hover:bg-[#d94e20] focus:outline-none focus:ring-4 focus:ring-orange-200">
                    Show my options
                  </button>
                </div>
              </form>

              <div className="mt-6 grid max-w-2xl grid-cols-3 divide-x divide-slate-200 rounded-2xl border border-slate-200 bg-white/75 py-4 shadow-sm backdrop-blur">
                <TrustStat value={city.schoolCount.toLocaleString("en-IN")} label="schools" />
                <TrustStat value={locationCount.toLocaleString("en-IN")} label="locations" />
                <TrustStat value="4" label="formats" />
              </div>
              <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-slate-500"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Unavailable details are marked clearly, never guessed.</p>
            </div>

            <div className="relative min-h-[430px] lg:min-h-[570px]">
              <div className="absolute inset-0 overflow-hidden rounded-[2rem] bg-[#10243f] shadow-[0_32px_80px_rgba(16,36,63,.22)]">
                <img src={familyHero} alt="A family exploring a school campus" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#10243f]/60 via-transparent to-transparent" />
                <div className="absolute inset-x-5 bottom-5 rounded-2xl border border-white/20 bg-[#10243f]/85 p-5 text-white backdrop-blur-md sm:inset-x-auto sm:left-6 sm:w-80">
                  <p className="text-xs font-extrabold uppercase tracking-[.16em] text-orange-200">A simple promise</p>
                  <p className="mt-2 text-lg font-black leading-snug">Less searching. More confidence in your shortlist.</p>
                </div>
              </div>
              <div className="absolute -left-5 top-8 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl xl:flex">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50"><BadgeCheck className="text-emerald-600" /></span>
                <div><strong className="block text-sm text-[#10243f]">Clear information</strong><span className="text-xs text-slate-500">Easy to scan and compare</span></div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-slate-200 bg-white">
          <div className="mx-auto grid max-w-7xl gap-1 px-4 py-5 sm:px-6 md:grid-cols-3 lg:px-8">
            <JourneyStep number="01" icon={<Search />} title="Discover" text="Start with area, format or board" />
            <JourneyStep number="02" icon={<SlidersHorizontal />} title="Compare" text="See meaningful differences together" />
            <JourneyStep number="03" icon={<Heart />} title="Decide" text="Save the options that feel strongest" />
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Start with what fits your family" title="Four ways a school day can work" description="Choosing the right format first removes hundreds of irrelevant options." action={<Link to={`${cityBase}/schools`} className="inline-flex items-center gap-1 text-sm font-extrabold text-[#d94e20]">View all schools <ArrowRight className="h-4 w-4" /></Link>} />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {schoolCategories.map(category => <Link key={category.title} to={`${cityBase}/schools?type=${encodeURIComponent(category.title)}`} className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,.04)] transition hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl"><span className={`grid h-14 w-14 place-items-center rounded-2xl ${category.style}`}><category.icon /></span><h3 className="mt-6 text-xl font-black text-[#10243f]">{category.title}</h3><p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">{category.description}</p><span className="mt-5 flex items-center gap-1 text-sm font-extrabold text-[#d94e20]">Explore options<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span></Link>)}
          </div>
        </section>

        <section id="popular-localities" className="scroll-mt-24 bg-[#10243f] py-16 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading inverse eyebrow="Make the daily journey easier" title={`Find schools near home in ${city.name}`} description="A shorter commute can mean calmer mornings, more family time and better energy for learning." />
            {popularAreas.length || popularLocalities.length || city.localities.length ? <>
              <div className="mt-8 grid gap-5 lg:grid-cols-2">
                <LocationGroup title="Popular areas" items={popularAreas} citySlug={city.slug} icon={<MapPin />} />
                <LocationGroup title="Popular localities" items={popularLocalities} citySlug={city.slug} icon={<Building2 />} emptyText={`More locality choices for ${city.name} are being organised.`} />
              </div>
              {showAllLocalities && <div className="mt-6 rounded-3xl border border-white/15 bg-white/10 p-6"><h3 className="text-xl font-black">All localities in {city.name}</h3><div className="mt-5 flex flex-wrap gap-2">{city.localities.map(locality => <LocalityLink key={locality} citySlug={city.slug} locality={locality} inverse />)}</div></div>}
              {city.localities.length > 0 && <button onClick={() => setShowAllLocalities(value => !value)} className="mx-auto mt-7 flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-extrabold text-white hover:bg-white/15">{showAllLocalities ? "Hide all localities" : `View all ${city.localities.length.toLocaleString("en-IN")} localities`}{showAllLocalities ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}</button>}
            </> : <div className="mt-8 rounded-3xl border border-white/15 bg-white/10 p-10 text-center"><MapPin className="mx-auto h-9 w-9 text-orange-300" /><h3 className="mt-4 text-xl font-black">Locality information is being organised</h3><Link to={`${cityBase}/schools`} className="mt-5 inline-flex items-center gap-2 font-extrabold text-orange-300">Browse all schools <ArrowRight className="h-4 w-4" /></Link></div>}
          </div>
        </section>

        <section id="school-tools" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Curriculum matters" title={`Explore schools by board in ${city.name}`} description="Choose a familiar curriculum or understand the options before narrowing your list." action={<Link to={`${cityBase}/schools`} className="inline-flex items-center gap-1 text-sm font-extrabold text-[#d94e20]">Browse all <ArrowRight className="h-4 w-4" /></Link>} />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {boards.map((board, index) => <Link key={board} to={`${cityBase}/schools?board=${encodeURIComponent(board)}`} className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-lg"><span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl font-black ${index % 3 === 0 ? "bg-orange-50 text-[#d94e20]" : index % 3 === 1 ? "bg-blue-50 text-blue-700" : "bg-emerald-50 text-emerald-700"}`}>{board.slice(0, 2)}</span><span><strong className="block text-base text-[#10243f]">{board}</strong><small className="text-slate-500">Schools in {city.name}</small></span><ArrowRight className="ml-auto h-4 w-4 text-slate-300 transition group-hover:translate-x-1 group-hover:text-[#ed5d2b]" /></Link>)}
          </div>
        </section>

        <section id="most-viewed-schools" className="scroll-mt-24 bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="A useful place to begin" title={`Schools parents are exploring in ${city.name}`} description="Use popularity as a starting point, then compare each school against your own priorities." action={<Link to={`${cityBase}/schools?sort=rating`} className="inline-flex items-center gap-1 text-sm font-extrabold text-[#d94e20]">See all schools <ArrowRight className="h-4 w-4" /></Link>} />
            {city.directoryReady && discovery.mostViewedSchools.length ? <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{discovery.mostViewedSchools.slice(0, 4).map(school => <FeaturedSchoolCard key={school.slug} school={school} cityName={city.name} citySlug={city.slug} />)}</div> : fallbackMostViewedSchools.length ? <div className="mt-8 grid gap-6 lg:grid-cols-2">{fallbackMostViewedSchools.map(school => <SchoolCard key={school.slug} school={school} compact />)}</div> : <div className="mt-8 rounded-3xl border border-dashed bg-slate-50 p-10 text-center"><h3 className="text-xl font-black text-[#10243f]">Verified school profiles are being prepared</h3><p className="mt-2 text-slate-500">Locality and board guides are available now. School profiles will appear here as each area is completed.</p></div>}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid overflow-hidden rounded-[2rem] bg-[#10243f] shadow-[0_28px_70px_rgba(16,36,63,.18)] lg:grid-cols-[1fr_.82fr]">
            <div className="p-8 sm:p-12"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-orange-300"><ListChecks /></span><p className="mt-6 text-sm font-extrabold uppercase tracking-[.16em] text-orange-300">Turn options into a decision</p><h2 className="mt-3 text-3xl font-black text-white sm:text-4xl">Compare schools without juggling endless tabs.</h2><p className="mt-4 max-w-xl leading-7 text-slate-300">Put fees, boards, classes, ratios and admission status side by side. The differences become much easier to see.</p><Link to={`${cityBase}/schools/compare`} className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#ed5d2b] px-6 py-3 font-extrabold text-white shadow-lg shadow-orange-950/20 transition hover:-translate-y-0.5 hover:bg-[#d94e20]">Start comparing <ArrowRight className="h-4 w-4" /></Link></div>
            <div className="relative min-h-80 overflow-hidden"><img src={schoolCampus} alt="A welcoming school campus" className="absolute inset-0 h-full w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-r from-[#10243f] via-[#10243f]/30 to-transparent" /><div className="absolute bottom-6 right-6 w-64 rounded-2xl border border-white/25 bg-white/90 p-5 text-[#10243f] shadow-xl backdrop-blur"><div className="flex items-center gap-2 text-sm font-black"><Check className="h-4 w-4 text-emerald-600" /> Your priorities first</div><p className="mt-2 text-sm leading-6 text-slate-600">There is no universal best school. There is a best fit for your child.</p></div></div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pb-8 pt-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Explore at your pace" title={`More ways to find the right fit in ${city.name}`} description="Use the route that matches the question already on your mind." />
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <ExploreGroup title="Schools by class" citySlug={city.slug} parameter="grade" items={grades} />
            <ExploreGroup title="Schools by category" citySlug={city.slug} parameter="type" items={schoolCategories.map(category => category.title)} />
            <DecisionTools citySlug={city.slug} />
          </div>
        </section>
      </main>
    </SchoolPage>
  );
}

function TrustStat({ value, label }: { value: string; label: string }) {
  return <div className="px-2 text-center"><strong className="block text-xl font-black text-[#10243f] sm:text-2xl">{value}</strong><span className="mt-0.5 block text-xs font-bold uppercase tracking-wide text-slate-400">{label}</span></div>;
}

function JourneyStep({ number, icon, title, text }: { number: string; icon: ReactNode; title: string; text: string }) {
  return <div className="flex items-center gap-4 rounded-2xl px-4 py-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-orange-50 text-[#d94e20]">{icon}</span><div><span className="text-[10px] font-black tracking-[.18em] text-slate-400">STEP {number}</span><p className="font-black text-[#10243f]">{title} <span className="font-medium text-slate-500">· {text}</span></p></div></div>;
}

function SectionHeading({ eyebrow, title, description, action, inverse = false }: { eyebrow: string; title: string; description?: string; action?: ReactNode; inverse?: boolean }) {
  return <div className="flex flex-wrap items-end justify-between gap-5"><div className="max-w-3xl"><p className={`text-sm font-extrabold uppercase tracking-[.14em] ${inverse ? "text-orange-300" : "text-[#d94e20]"}`}>{eyebrow}</p><h2 className={`mt-2 text-3xl font-black tracking-tight sm:text-4xl ${inverse ? "text-white" : "text-[#10243f]"}`}>{title}</h2>{description && <p className={`mt-3 max-w-2xl leading-7 ${inverse ? "text-slate-300" : "text-slate-500"}`}>{description}</p>}</div>{action}</div>;
}

function LocationGroup({ title, items, citySlug, icon, emptyText }: { title: string; items: string[]; citySlug: string; icon: ReactNode; emptyText?: string }) {
  return <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 text-orange-300">{icon}</span><div><h3 className="text-xl font-black">{title}</h3><p className="text-sm text-slate-300">Find schools around a familiar neighbourhood</p></div></div><div className="mt-5 flex flex-wrap gap-2">{items.length ? items.map(locality => <LocalityLink key={locality} citySlug={citySlug} locality={locality} inverse />) : <p className="rounded-xl bg-white/10 p-4 text-sm text-slate-300">{emptyText}</p>}</div></div>;
}

function LocalityLink({ citySlug, locality, inverse = false }: { citySlug: string; locality: string; inverse?: boolean }) {
  return <Link to={`/${citySlug}/schools?locality=${encodeURIComponent(locality)}`} className={`rounded-full border px-4 py-2 text-sm font-bold transition ${inverse ? "border-white/20 bg-white/5 text-slate-200 hover:border-orange-300 hover:bg-white/10 hover:text-white" : "border-slate-200 text-slate-600 hover:border-orange-300 hover:bg-orange-50 hover:text-[#d94e20]"}`}>{locality}</Link>;
}

function FeaturedSchoolCard({ school, cityName, citySlug }: { school: FeaturedSchool; cityName: string; citySlug: string }) {
  const withoutCity = school.name.endsWith(`, ${cityName}`) ? school.name.slice(0, -(cityName.length + 2)) : school.name;
  const [name, ...locationParts] = withoutCity.split(", ");
  const location = locationParts.join(", ") || cityName;
  const detailPath = citySlug === "delhi" ? `/${citySlug}/school/${school.slug}` : `/${citySlug}/schools`;
  return <article className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_8px_30px_rgba(15,23,42,.05)] transition hover:-translate-y-1 hover:shadow-xl"><div className="relative h-44 overflow-hidden bg-slate-100"><img src={schoolCampus} alt="School campus" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /><span className="absolute left-3 top-3 rounded-full bg-[#10243f]/90 px-3 py-1 text-xs font-extrabold text-white backdrop-blur"><Eye className="mr-1 inline h-3.5 w-3.5" /> Popular choice</span></div><div className="p-5"><h3 className="text-lg font-black leading-snug text-[#10243f]">{name}</h3><p className="mt-2 flex items-start gap-1.5 text-sm text-slate-500"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#ed5d2b]" /> {location}, {cityName}</p><Link to={detailPath} className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#d94e20]">Explore school <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link></div></article>;
}

function ExploreGroup({ title, citySlug, parameter, items }: { title: string; citySlug: string; parameter: string; items: readonly string[] }) {
  return <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-lg font-black text-[#10243f]">{title}</h3><div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">{items.map(item => <Link key={item} to={`/${citySlug}/schools?${parameter}=${encodeURIComponent(item)}`} className="flex items-center justify-between rounded-lg py-1 text-sm font-semibold text-slate-600 hover:text-[#d94e20]"><span>{item}</span><ArrowRight className="h-3.5 w-3.5" /></Link>)}</div></div>;
}

function DecisionTools({ citySlug }: { citySlug: string }) {
  const items = [
    ["Admissions open", `/${citySlug}/schools?admission=open`],
    ["Compare schools", `/${citySlug}/schools/compare`],
    ["My admission tracker", `/${citySlug}/admission-tracker`],
    ["All schools", `/${citySlug}/schools`],
  ];
  return <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-lg font-black text-[#10243f]">Decision tools</h3><div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">{items.map(([label, href]) => <Link key={label} to={href} className="flex items-center justify-between rounded-lg py-1 text-sm font-semibold text-slate-600 hover:text-[#d94e20]"><span>{label}</span><ArrowRight className="h-3.5 w-3.5" /></Link>)}</div></div>;
}
