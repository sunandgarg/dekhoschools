import { Link, useParams } from "react-router-dom";
import { useEffect } from "react";
import { Check, Minus, Star } from "lucide-react";
import { SchoolPage } from "@/components/schools/SchoolShell";
import { formatFee, getCity, getSchoolsForCity } from "@/data/schools";

export default function SchoolCompare() {
  const { citySlug } = useParams<{ citySlug?: string }>();
  const city = getCity(citySlug);
  const compared = getSchoolsForCity(city).slice(0,3);
  useEffect(() => { document.title = `Compare Schools in ${city.name} | DekhoSchools`; }, [city.name]);
  const rows = [
    ["Board", ...compared.map(s=>s.board)], ["School type", ...compared.map(s=>s.type)], ["Classes", ...compared.map(s=>s.classes)], ["Monthly fee", ...compared.map(s=>formatFee(s.monthlyFee))], ["Student ratio", ...compared.map(s=>s.ratio)], ["Established", ...compared.map(s=>String(s.established))],
  ];
  return <SchoolPage><main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"><p className="text-sm font-extrabold uppercase tracking-wider text-[#ed5d2b]">Side-by-side comparison</p><h1 className="mt-2 text-4xl font-black text-[#10243f]">Compare schools in {city.name}</h1><p className="mt-3 text-slate-500">See the details that matter most before you shortlist.</p><div className="mt-8 overflow-x-auto rounded-2xl border bg-white shadow-sm"><table className="min-w-[850px] w-full"><thead><tr><th className="w-44 bg-slate-50 p-5 text-left text-sm text-slate-500">Schools</th>{compared.map(s=><th key={s.slug} className="w-64 border-l p-5 text-left align-top"><img src={s.image} className="h-28 w-full rounded-xl object-cover" alt=""/><Link to={`/${city.slug}/school/${s.slug}`} className="mt-3 block text-lg font-black hover:text-[#ed5d2b]">{s.name}</Link><span className="mt-1 flex items-center gap-1 text-sm text-amber-500"><Star className="h-4 w-4 fill-current" /> {s.rating}</span></th>)}</tr></thead><tbody>{rows.map(([label,...values])=><tr key={label} className="border-t"><th className="bg-slate-50 p-5 text-left text-sm font-extrabold text-slate-600">{label}</th>{values.map((value,i)=><td key={i} className="border-l p-5 text-sm font-bold">{value}</td>)}</tr>)}<tr className="border-t"><th className="bg-slate-50 p-5 text-left text-sm font-extrabold text-slate-600">Admissions open</th>{compared.map(s=><td key={s.slug} className="border-l p-5">{s.admissionOpen?<Check className="text-emerald-600"/>:<Minus className="text-slate-300"/>}</td>)}</tr><tr className="border-t"><th className="bg-slate-50 p-5" />{compared.map(s=><td key={s.slug} className="border-l p-5"><button className="w-full rounded-xl bg-[#ed5d2b] px-4 py-3 text-sm font-extrabold text-white">Enquire now</button></td>)}</tr></tbody></table></div></main></SchoolPage>;
}
