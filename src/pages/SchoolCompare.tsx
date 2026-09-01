import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Check, Eye, Minus } from "lucide-react";
import { SchoolPage } from "@/components/schools/SchoolShell";
import { formatFee, getCity } from "@/data/schools";
import { useSchoolDirectory } from "@/hooks/useSchoolDirectory";
import { getComparedSchoolSlugs, setComparedSchoolSlugs } from "@/utils/schoolCompare";
import schoolCampus from "@/assets/dekhoschools-school-campus.webp";
import { SEO } from "@/components/SEO";

export default function SchoolCompare() {
  const { citySlug } = useParams<{ citySlug?: string }>();
  const city = getCity(citySlug);
  const { schools, loading, error } = useSchoolDirectory(city);
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);

  useEffect(() => { document.title = `Compare Schools in ${city.name} | DekhoSchools`; }, [city.name]);
  useEffect(() => {
    if (!schools.length) return;
    const saved = getComparedSchoolSlugs(city.slug).filter(slug => schools.some(school => school.slug === slug));
    const next = saved.length ? saved : schools.slice(0, 3).map(school => school.slug);
    setSelectedSlugs(next);
    setComparedSchoolSlugs(city.slug, next);
  }, [city.slug, schools]);

  const compared = useMemo(() => selectedSlugs.map(slug => schools.find(school => school.slug === slug)).filter(Boolean), [selectedSlugs, schools]);
  const updateSlot = (index: number, slug: string) => {
    const next = [...selectedSlugs];
    next[index] = slug;
    const unique = [...new Set(next)];
    setSelectedSlugs(unique);
    setComparedSchoolSlugs(city.slug, unique);
  };
  const rows = [
    ["Board", ...compared.map(school => school!.board)],
    ["School type", ...compared.map(school => school!.type)],
    ["Classes", ...compared.map(school => school!.classes)],
    ["Monthly fee", ...compared.map(school => school!.monthlyFee ? formatFee(school!.monthlyFee) : "Contact school")],
    ["Student ratio", ...compared.map(school => school!.ratio)],
  ];

  return <SchoolPage><SEO title={`Compare Schools in ${city.name} | DekhoSchools`} description={`Compare schools in ${city.name} side by side by board, school type, classes, fees, student ratio and admission status.`} canonical={`/${city.slug}/schools/compare`} /><main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"><p className="text-sm font-extrabold uppercase tracking-wider text-[#d94e20]">Side-by-side comparison</p><h1 className="mt-2 text-4xl font-black tracking-tight text-[#10243f]">Compare schools in {city.name}</h1><p className="mt-3 text-slate-500">Choose up to three schools and compare the details that matter most.</p>{error && <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 font-bold text-red-700">{error}</div>}{loading ? <div className="mt-8 rounded-2xl border bg-white p-12 text-center font-bold text-slate-500">Loading the school directory...</div> : <><div className="mt-7 grid gap-3 md:grid-cols-3">{[0, 1, 2].map(index => <label key={index} className="rounded-2xl border bg-white p-4 text-sm font-bold text-slate-600 shadow-sm">School {index + 1}<select value={selectedSlugs[index] || ""} onChange={event => updateSlot(index, event.target.value)} className="mt-2 h-12 w-full rounded-xl border bg-slate-50 px-3 text-sm font-bold text-slate-800 outline-none focus:border-[#ed5d2b]"><option value="">Choose a school</option>{schools.map(school => <option key={school.slug} value={school.slug}>{school.name} - {school.locality}</option>)}</select></label>)}</div><div className="mt-6 overflow-x-auto rounded-3xl border bg-white shadow-sm"><table className="min-w-[850px] w-full"><thead><tr><th className="w-44 bg-slate-50 p-5 text-left text-sm text-slate-500">Schools</th>{compared.map(school => <th key={school!.slug} className="w-64 border-l p-5 text-left align-top"><img src={schoolCampus} className="h-28 w-full rounded-xl object-cover" alt="Representative school campus" /><Link to={`/${city.slug}/school/${school!.slug}`} className="mt-3 block text-lg font-black hover:text-[#ed5d2b]">{school!.name}</Link>{school!.interestCount ? <span className="mt-1 flex items-center gap-1 text-sm text-slate-500"><Eye className="h-4 w-4" /> {school!.interestCount.toLocaleString("en-IN")} interested</span> : <span className="mt-1 block text-xs font-bold text-slate-400">School information</span>}</th>)}</tr></thead><tbody>{rows.map(([label, ...values]) => <tr key={String(label)} className="border-t"><th className="bg-slate-50 p-5 text-left text-sm font-extrabold text-slate-600">{label}</th>{values.map((value, index) => <td key={index} className="border-l p-5 text-sm font-bold">{value}</td>)}</tr>)}<tr className="border-t"><th className="bg-slate-50 p-5 text-left text-sm font-extrabold text-slate-600">Admissions open</th>{compared.map(school => <td key={school!.slug} className="border-l p-5">{school!.admissionOpen ? <Check className="text-emerald-600" /> : <Minus className="text-slate-300" />}</td>)}</tr><tr className="border-t"><th className="bg-slate-50 p-5" />{compared.map(school => <td key={school!.slug} className="border-l p-5"><Link to={`/${city.slug}/school/${school!.slug}#enquiry`} className="block w-full rounded-xl bg-[#10243f] px-4 py-3 text-center text-sm font-extrabold text-white hover:bg-[#173554]">Ask about admission</Link></td>)}</tr></tbody></table></div></>}</main></SchoolPage>;
}
