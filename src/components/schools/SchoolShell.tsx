import { useState } from "react";
import { Link, NavLink, useNavigate, useParams } from "react-router-dom";
import { BookOpenCheck, ChevronDown, Heart, MapPin, Menu, Search, UserRound, X } from "lucide-react";
import { cities, getCity } from "@/data/schools";

export function SchoolLogo({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2" aria-label="DekhoSchools home">
      <span className="grid h-10 w-10 place-items-center rounded-[.9rem] bg-[#ed5d2b] text-white shadow-[0_8px_20px_rgba(237,93,43,.25)]"><BookOpenCheck className="h-5 w-5" /></span>
      <span><span className={`block text-xl font-black leading-none tracking-[-.04em] ${inverse ? "text-white" : "text-[#10243f]"}`}>dekho<span className="text-[#ed5d2b]">Schools</span></span><span className={`mt-1 hidden text-[9px] font-extrabold uppercase tracking-[.18em] sm:block ${inverse ? "text-slate-400" : "text-slate-400"}`}>Choose with confidence</span></span>
    </Link>
  );
}

export function SchoolHeader() {
  const [open, setOpen] = useState(false);
  const [citiesOpen, setCitiesOpen] = useState(false);
  const [cityQuery, setCityQuery] = useState("");
  const { citySlug } = useParams<{ citySlug?: string }>();
  const city = getCity(citySlug);
  const navigate = useNavigate();
  const cityBase = `/${city.slug}`;
  const nav = [
    ["Explore Schools", `${cityBase}/schools`],
    ["Admission Tracker", `${cityBase}/admission-tracker`],
    ["Compare Schools", `${cityBase}/schools/compare`],
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 shadow-[0_4px_24px_rgba(15,23,42,.035)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-5 px-4 sm:px-6 lg:px-8">
        <SchoolLogo />
        <div className="relative hidden md:block"><button onClick={() => setCitiesOpen(!citiesOpen)} className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-700 transition hover:border-orange-200 hover:bg-orange-50"><MapPin className="h-4 w-4 text-[#ed5d2b]" /> {city.name} <ChevronDown className={`h-4 w-4 transition ${citiesOpen ? "rotate-180" : ""}`} /></button>{citiesOpen && <div className="absolute left-0 top-full z-50 mt-3 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"><div className="border-b p-3"><input autoFocus value={cityQuery} onChange={event => setCityQuery(event.target.value)} className="h-10 w-full rounded-xl bg-slate-100 px-3 text-sm outline-none focus:ring-2 focus:ring-[#ed5d2b]" placeholder="Search city" /></div><div className="max-h-80 overflow-auto p-2">{cities.filter(item => `${item.name} ${item.state}`.toLowerCase().includes(cityQuery.toLowerCase())).map(item => <button key={item.slug} onClick={() => { setCitiesOpen(false); navigate(`/${item.slug}`); }} className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-bold hover:bg-orange-50 ${item.slug === city.slug ? "bg-orange-50 text-[#d94e20]" : "text-slate-700"}`}><span>{item.name}</span><span className="text-xs font-medium text-slate-400">{item.state}</span></button>)}</div><Link onClick={()=>setCitiesOpen(false)} to="/" className="block border-t px-4 py-3 text-center text-sm font-extrabold text-[#d94e20]">View all cities</Link></div>}</div>
        <nav className="hidden flex-1 items-center justify-center gap-7 lg:flex">
          {nav.map(([label, href]) => (
            <NavLink key={label} to={href} className={({ isActive }) => `text-sm font-bold transition ${isActive ? "text-[#d94e20]" : "text-slate-600 hover:text-[#d94e20]"}`}>{label}</NavLink>
          ))}
          <Link to={`${cityBase}#school-tools`} className="flex items-center gap-1 text-sm font-bold text-slate-600 hover:text-[#d94e20]">School guides <ChevronDown className="h-4 w-4" /></Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link to={`${cityBase}/schools`} aria-label="Search" className="grid h-10 w-10 place-items-center rounded-full text-slate-600 hover:bg-slate-100"><Search className="h-5 w-5" /></Link>
          <Link to={`${cityBase}/admission-tracker`} aria-label="Shortlisted schools" className="hidden h-10 w-10 place-items-center rounded-full text-slate-600 hover:bg-slate-100 sm:grid"><Heart className="h-5 w-5" /></Link>
          <Link to="/auth" className="hidden items-center gap-2 rounded-full bg-[#10243f] px-4 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#173554] sm:flex"><UserRound className="h-4 w-4" /> Sign in</Link>
          <button onClick={() => setOpen(!open)} className="grid h-10 w-10 place-items-center rounded-full lg:hidden" aria-label="Menu">{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && (
        <nav className="border-t bg-white px-4 py-4 shadow-xl lg:hidden">
          {nav.map(([label, href]) => <Link onClick={() => setOpen(false)} key={label} to={href} className="block rounded-xl px-3 py-3 font-bold text-slate-700 hover:bg-orange-50">{label}</Link>)}
          <Link onClick={() => setOpen(false)} to={`${cityBase}#school-tools`} className="block rounded-xl px-3 py-3 font-bold text-slate-700 hover:bg-orange-50">School guides</Link>
          <Link onClick={() => setOpen(false)} to="/auth" className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-[#10243f] px-4 py-3 font-extrabold text-white"><UserRound className="h-4 w-4" /> Sign in</Link>
        </nav>
      )}
    </header>
  );
}

export function SchoolFooter() {
  const { citySlug } = useParams<{ citySlug?: string }>();
  const city = getCity(citySlug);
  const cityBase = `/${city.slug}`;
  const footerGroups = [
    {
      title: "Explore",
      items: [
        [`Schools in ${city.name}`, `${cityBase}/schools`],
        ["CBSE Schools", `${cityBase}/schools?board=CBSE`],
        ["ICSE Schools", `${cityBase}/schools?board=ICSE`],
        ["Boarding Schools", `${cityBase}/schools?type=Boarding%20School`],
        ["Play Schools", `${cityBase}/schools?type=Play%20School`],
      ],
    },
    {
      title: "For parents",
      items: [
        ["Admission tracker", `${cityBase}/admission-tracker`],
        ["Compare schools", `${cityBase}/schools/compare`],
        ["Nursery admissions", `${cityBase}/schools?grade=Nursery`],
        ["Most viewed schools", `${cityBase}#most-viewed-schools`],
        ["Schools by locality", `${cityBase}#popular-localities`],
      ],
    },
    {
      title: "School categories",
      items: [
        ["Day Schools", `${cityBase}/schools?type=Day%20School`],
        ["Boarding Schools", `${cityBase}/schools?type=Boarding%20School`],
        ["Day Boarding Schools", `${cityBase}/schools?type=Day%20Boarding%20School`],
        ["Play Schools", `${cityBase}/schools?type=Play%20School`],
        ["All school boards", `${cityBase}/schools`],
      ],
    },
  ];
  return (
    <footer className="mt-16 bg-[#10243f] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-1"><SchoolLogo inverse /><p className="mt-4 text-sm leading-6 text-slate-400">Helping parents discover, compare and connect with the right school for their child.</p><p className="mt-5 flex items-center gap-2 text-sm font-bold text-slate-300"><MapPin className="h-4 w-4 text-[#ed5d2b]" /> Exploring {city.name}, {city.state}</p></div>
        {footerGroups.map(group => <div key={group.title}><h3 className="font-extrabold text-white">{group.title}</h3><ul className="mt-4 space-y-3 text-sm">{group.items.map(([label, href]) => <li key={label}><Link to={href} className="hover:text-white">{label}</Link></li>)}</ul></div>)}
      </div>
      <div className="mx-auto max-w-7xl border-t border-white/10 px-4 py-8 sm:px-6 lg:px-8"><h3 className="text-sm font-extrabold uppercase tracking-wider text-white">Explore schools by city</h3><div className="mt-4 flex flex-wrap gap-x-5 gap-y-3">{cities.map(item => <Link key={item.slug} to={`/${item.slug}`} className={`text-sm hover:text-white ${item.slug === city.slug ? "font-extrabold text-orange-300" : "text-slate-400"}`}>{item.name}</Link>)}</div></div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-slate-500">© 2026 DekhoSchools. Built for better school decisions.</div>
    </footer>
  );
}

export function SchoolPage({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#f7f8fb] text-slate-950"><SchoolHeader />{children}<SchoolFooter /></div>;
}
