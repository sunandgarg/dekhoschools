import { useState } from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, Heart, MapPin, Star, Users } from "lucide-react";
import type { School } from "@/data/schools";
import { formatFee } from "@/data/schools";

export function SchoolCard({ school, compact = false }: { school: School; compact?: boolean }) {
  const [saved, setSaved] = useState(false);
  const detailPath = `/${school.citySlug || "chennai"}/school/${school.slug}`;
  return (
    <article className={`group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_30px_rgba(15,23,42,.06)] transition hover:-translate-y-0.5 hover:shadow-xl ${compact ? "" : "md:flex"}`}>
      <div className={`relative overflow-hidden ${compact ? "h-44" : "h-52 md:h-auto md:w-64 md:shrink-0"}`}>
        <img src={school.image} alt={`${school.name} campus`} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 to-transparent" />
        {school.admissionOpen && <span className="absolute left-3 top-3 rounded-full bg-emerald-500 px-3 py-1 text-xs font-extrabold text-white">Admissions open</span>}
        <button onClick={() => setSaved(!saved)} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/95 shadow" aria-label="Save school"><Heart className={`h-4 w-4 ${saved ? "fill-[#ed5d2b] text-[#ed5d2b]" : "text-slate-700"}`} /></button>
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div><div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">{school.verified && <BadgeCheck className="h-4 w-4 text-blue-600" />} Verified school</div><Link to={detailPath} className="mt-1 block text-xl font-extrabold leading-tight text-slate-950 hover:text-[#ed5d2b]">{school.name}</Link><p className="mt-1 flex items-center gap-1 text-sm text-slate-500"><MapPin className="h-4 w-4" />{school.locality}, {school.city}</p></div>
          <span className="flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-sm font-extrabold text-emerald-700"><Star className="h-3.5 w-3.5 fill-current" /> {school.rating}</span>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 border-y border-slate-100 py-4 sm:grid-cols-4">
          <Stat label="Classes" value={school.classes} />
          <Stat label="Monthly fee" value={`From ${formatFee(school.monthlyFee)}`} />
          <Stat label="Board" value={school.board} />
          <Stat label="Student ratio" value={school.ratio} icon={<Users className="h-3.5 w-3.5" />} />
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <label className="mr-auto flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-600"><input type="checkbox" className="h-4 w-4 accent-[#ed5d2b]" /> Compare</label>
          <button className="rounded-xl border border-[#ed5d2b] px-4 py-2.5 text-sm font-extrabold text-[#ed5d2b] hover:bg-orange-50">Enquire now</button>
          <Link to={detailPath} className="rounded-xl bg-[#ed5d2b] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[#d94e20]">View details</Link>
        </div>
      </div>
    </article>
  );
}

function Stat({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return <div><div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{label}</div><div className="mt-1 flex items-center gap-1 text-sm font-extrabold text-slate-800">{icon}{value}</div></div>;
}
