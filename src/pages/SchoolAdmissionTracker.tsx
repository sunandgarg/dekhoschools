import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ClipboardCheck, Heart } from "lucide-react";
import { SchoolCard } from "@/components/schools/SchoolCard";
import { SchoolPage } from "@/components/schools/SchoolShell";
import { getCity } from "@/data/schools";
import { useSchoolDirectory } from "@/hooks/useSchoolDirectory";
import { getShortlistedSchoolSlugs, schoolShortlistChangedEvent } from "@/utils/schoolShortlist";
import { SEO } from "@/components/SEO";

type SavedEnquiry = {
  school?: string;
  city?: string;
  parentName?: string;
  mobile?: string;
  grade?: string;
  createdAt?: string;
};

function readEnquiries(cityName: string): SavedEnquiry[] {
  try {
    const value = JSON.parse(localStorage.getItem("school_atlas_enquiries") || "[]");
    return Array.isArray(value) ? value.filter(item => item?.city === cityName) : [];
  } catch {
    return [];
  }
}

export default function SchoolAdmissionTracker() {
  const { citySlug } = useParams();
  const city = getCity(citySlug);
  const { schools, loading } = useSchoolDirectory(city);
  const [shortlistedSlugs, setShortlistedSlugs] = useState<string[]>(() => getShortlistedSchoolSlugs(city.slug));
  const [enquiries] = useState<SavedEnquiry[]>(() => readEnquiries(city.name));

  useEffect(() => {
    const refresh = () => setShortlistedSlugs(getShortlistedSchoolSlugs(city.slug));
    window.addEventListener(schoolShortlistChangedEvent, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(schoolShortlistChangedEvent, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [city.slug]);

  const shortlisted = useMemo(
    () => shortlistedSlugs.map(slug => schools.find(school => school.slug === slug)).filter(Boolean),
    [schools, shortlistedSlugs],
  );

  return <SchoolPage><SEO title={`Admission Tracker for ${city.name} | DekhoSchools`} description="Your private on-device school shortlist and saved admission enquiries." canonical={`/${city.slug}/admission-tracker`} robots="noindex, nofollow, noarchive" /><main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <div className="rounded-3xl bg-[#10243f] px-6 py-9 text-white sm:px-10">
      <p className="text-sm font-extrabold uppercase tracking-widest text-orange-300">Your admission workspace</p>
      <h1 className="mt-2 text-3xl font-black sm:text-5xl">Admission tracker for {city.name}</h1>
      <p className="mt-3 max-w-2xl text-slate-300">Keep shortlisted schools and submitted enquiries together on this device.</p>
    </div>

    <section className="mt-10">
      <div className="flex items-center gap-3"><Heart className="text-[#ed5d2b]" /><h2 className="text-2xl font-black text-[#10243f]">Shortlisted schools</h2></div>
      {loading ? <p className="mt-5 text-slate-500">Loading your shortlist...</p> : shortlisted.length ? <div className="mt-6 grid gap-5 xl:grid-cols-2">{shortlisted.map(school => <SchoolCard key={school!.slug} school={school!} compact />)}</div> : <div className="mt-5 rounded-2xl border border-dashed bg-white p-8 text-center"><p className="font-bold text-slate-700">No schools shortlisted yet.</p><Link to={`/${city.slug}/schools`} className="mt-4 inline-flex rounded-xl bg-[#ed5d2b] px-5 py-3 text-sm font-extrabold text-white">Explore schools</Link></div>}
    </section>

    <section className="mt-12">
      <div className="flex items-center gap-3"><ClipboardCheck className="text-[#ed5d2b]" /><h2 className="text-2xl font-black text-[#10243f]">Saved enquiries</h2></div>
      {enquiries.length ? <div className="mt-6 overflow-hidden rounded-2xl border bg-white"><div className="divide-y">{enquiries.map((enquiry, index) => <div key={`${enquiry.createdAt}-${index}`} className="grid gap-2 p-5 sm:grid-cols-[1fr_auto]"><div><strong className="text-[#10243f]">{enquiry.school || "School enquiry"}</strong><p className="mt-1 text-sm text-slate-500">{enquiry.grade || "Class not selected"} · {enquiry.parentName || "Parent"}</p></div><span className="text-xs font-bold text-slate-400">{enquiry.createdAt ? new Date(enquiry.createdAt).toLocaleDateString("en-IN") : "Saved locally"}</span></div>)}</div></div> : <p className="mt-5 rounded-2xl border border-dashed bg-white p-8 text-center text-slate-500">Enquiries submitted from a school profile will appear here.</p>}
    </section>
  </main></SchoolPage>;
}
