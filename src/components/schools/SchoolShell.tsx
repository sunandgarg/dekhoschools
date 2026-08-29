import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ChevronDown, Heart, MapPin, Menu, Search, UserRound, X } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { cities, getCity } from "@/data/schools";

export function SchoolLogo() {
  return (
    <Link to="/" className="flex items-center gap-2" aria-label="DekhoSchools home">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#ed5d2b] text-lg font-black text-white shadow-sm">D</span>
      <span className="text-xl font-black tracking-tight text-slate-950">dekho<span className="text-[#ed5d2b]">Schools</span></span>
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
    ["Admission Tracker", `${cityBase}/schools?admission=open`],
    ["Compare Schools", `${cityBase}/schools/compare`],
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-5 px-4 sm:px-6 lg:px-8">
        <SchoolLogo />
        <div className="relative hidden md:block"><button onClick={() => setCitiesOpen(!citiesOpen)} className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-2 text-sm font-bold text-slate-700"><MapPin className="h-4 w-4 text-[#ed5d2b]" /> {city.name} <ChevronDown className="h-4 w-4" /></button>{citiesOpen && <div className="absolute left-0 top-full z-50 mt-3 w-80 overflow-hidden rounded-2xl border bg-white shadow-2xl"><div className="border-b p-3"><input autoFocus value={cityQuery} onChange={event => setCityQuery(event.target.value)} className="h-10 w-full rounded-xl bg-slate-100 px-3 text-sm outline-none" placeholder="Search city" /></div><div className="max-h-80 overflow-auto p-2">{cities.filter(item => `${item.name} ${item.state}`.toLowerCase().includes(cityQuery.toLowerCase())).map(item => <button key={item.slug} onClick={() => { setCitiesOpen(false); navigate(`/${item.slug}`); }} className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-bold hover:bg-orange-50 ${item.slug === city.slug ? "bg-orange-50 text-[#ed5d2b]" : "text-slate-700"}`}><span>{item.name}</span><span className="text-xs font-medium text-slate-400">{item.state}</span></button>)}</div><Link onClick={()=>setCitiesOpen(false)} to="/" className="block border-t px-4 py-3 text-center text-sm font-extrabold text-[#ed5d2b]">View all cities</Link></div>}</div>
        <nav className="hidden flex-1 items-center justify-center gap-7 lg:flex">
          {nav.map(([label, href]) => (
            <NavLink key={label} to={href} className="text-sm font-bold text-slate-600 transition hover:text-[#ed5d2b]">{label}</NavLink>
          ))}
          <button className="flex items-center gap-1 text-sm font-bold text-slate-600">Resources <ChevronDown className="h-4 w-4" /></button>
        </nav>
        <div className="flex items-center gap-2">
          <Link to={`${cityBase}/schools`} aria-label="Search" className="grid h-10 w-10 place-items-center rounded-full text-slate-600 hover:bg-slate-100"><Search className="h-5 w-5" /></Link>
          <button aria-label="Shortlisted schools" className="hidden h-10 w-10 place-items-center rounded-full text-slate-600 hover:bg-slate-100 sm:grid"><Heart className="h-5 w-5" /></button>
          <button className="hidden items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-800 sm:flex"><UserRound className="h-4 w-4" /> Sign in</button>
          <button onClick={() => setOpen(!open)} className="grid h-10 w-10 place-items-center rounded-full lg:hidden" aria-label="Menu">{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && (
        <nav className="border-t bg-white px-4 py-4 lg:hidden">
          {nav.map(([label, href]) => <Link onClick={() => setOpen(false)} key={label} to={href} className="block rounded-xl px-3 py-3 font-bold text-slate-700 hover:bg-orange-50">{label}</Link>)}
        </nav>
      )}
    </header>
  );
}

export function SchoolFooter() {
  const { citySlug } = useParams<{ citySlug?: string }>();
  const city = getCity(citySlug);
  return (
    <footer className="mt-16 bg-[#10243f] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-1"><SchoolLogo /><p className="mt-4 text-sm leading-6 text-slate-400">Helping parents discover, compare and connect with the right school for their child.</p></div>
        {[
          ["Explore", `Schools in ${city.name}`, "CBSE Schools", "ICSE Schools", "Play Schools"],
          ["For parents", "Admission tracker", "Compare schools", "Age eligibility", "School reviews"],
          ["Company", "About us", "Contact", "Privacy", "Terms"],
        ].map(([title, ...items]) => <div key={title}><h3 className="font-extrabold text-white">{title}</h3><ul className="mt-4 space-y-3 text-sm">{items.map(item => <li key={item}><a href="#" className="hover:text-white">{item}</a></li>)}</ul></div>)}
      </div>
      <div className="mx-auto max-w-7xl border-t border-white/10 px-4 py-8 sm:px-6 lg:px-8"><h3 className="text-sm font-extrabold uppercase tracking-wider text-white">Cities</h3><div className="mt-4 flex flex-wrap gap-x-5 gap-y-3">{cities.map(item => <Link key={item.slug} to={`/${item.slug}`} className="text-sm text-slate-400 hover:text-white">{item.name}</Link>)}</div></div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-slate-500">© 2026 DekhoSchools. Built for better school decisions.</div>
    </footer>
  );
}

export function SchoolPage({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#f7f8fb] text-slate-950"><SchoolHeader />{children}<SchoolFooter /></div>;
}
