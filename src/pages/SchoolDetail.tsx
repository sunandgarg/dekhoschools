import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { BadgeCheck, BookOpen, CalendarDays, Check, Clock, ExternalLink, Eye, FileText, Heart, Mail, MapPin, Phone, School, Share2, Star, Trophy, Users, X } from "lucide-react";
import { SchoolPage } from "@/components/schools/SchoolShell";
import { formatFee, getCity } from "@/data/schools";
import { useSchoolDirectory, useSchoolProfile } from "@/hooks/useSchoolDirectory";
import { getShortlistedSchoolSlugs, toggleShortlistedSchool } from "@/utils/schoolShortlist";
import schoolCampus from "@/assets/dekhoschools-school-campus.webp";
import { SEO } from "@/components/SEO";

export default function SchoolDetail() {
  const { slug, citySlug } = useParams();
  const city = getCity(citySlug);
  const { schools, loading, error } = useSchoolDirectory(city);
  const directorySchool = schools.find(item => item.slug === slug);
  const { details: loadedDetails } = useSchoolProfile(directorySchool?.profilePath);
  const school = useMemo(
    () => directorySchool ? { ...directorySchool, details: loadedDetails || directorySchool.details } : undefined,
    [directorySchool, loadedDetails],
  );
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState(false);
  const [shared, setShared] = useState(false);
  const [feeGrade, setFeeGrade] = useState("");
  const [eligibilityKey, setEligibilityKey] = useState("");

  useEffect(() => {
    if (school) document.title = `${school.name}, ${city.name}: Fees & Admission 2026-27 | DekhoSchools`;
  }, [school, city.name]);

  useEffect(() => {
    if (school) setSaved(getShortlistedSchoolSlugs(city.slug).includes(school.slug));
  }, [city.slug, school]);

  useEffect(() => {
    const firstFee = school?.details?.fees.classes[0];
    const firstEligibility = school?.details?.admission.eligibility[0];
    setFeeGrade(firstFee?.grade || "");
    setEligibilityKey(firstEligibility ? `${firstEligibility.academicYear}|${firstEligibility.grade}|${firstEligibility.stream || ""}` : "");
  }, [school]);

  const toggleSaved = () => {
    if (school) setSaved(toggleShortlistedSchool(city.slug, school.slug).includes(school.slug));
  };

  const shareSchool = async () => {
    if (!school) return;
    const shareData = { title: school.name, text: `View ${school.name} in ${city.name}`, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else await navigator.clipboard.writeText(window.location.href);
      setShared(true);
      window.setTimeout(() => setShared(false), 2000);
    } catch {
      // A cancelled share does not need an error state.
    }
  };

  const submitEnquiry = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const lead = { school: school?.name, city: city.name, parentName: form.get("parentName"), mobile: form.get("mobile"), grade: form.get("grade"), createdAt: new Date().toISOString() };
    try {
      const current = JSON.parse(localStorage.getItem("school_atlas_enquiries") || "[]");
      localStorage.setItem("school_atlas_enquiries", JSON.stringify([lead, ...(Array.isArray(current) ? current : [])].slice(0, 50)));
    } catch { /* The confirmation still works when browser storage is unavailable. */ }
    setSubmitted(true);
    event.currentTarget.reset();
  };

  if (loading) return <SchoolPage><main className="mx-auto max-w-7xl px-4 py-20 text-center"><h1 className="text-3xl font-black text-[#10243f]">Loading school details...</h1></main></SchoolPage>;
  if (!school) return <SchoolPage><main className="mx-auto max-w-7xl px-4 py-20 text-center"><h1 className="text-3xl font-black text-[#10243f]">School not found</h1><p className="mt-3 text-slate-500">{error || "This school is not available in the current city directory."}</p><Link to={`/${city.slug}/schools`} className="mt-6 inline-flex rounded-xl bg-[#ed5d2b] px-5 py-3 font-extrabold text-white">Browse schools in {city.name}</Link></main></SchoolPage>;

  const details = school.details;
  const selectedFee = details?.fees.classes.find(item => item.grade === feeGrade) || details?.fees.classes[0];
  const selectedEligibility = details?.admission.eligibility.find(item => `${item.academicYear}|${item.grade}|${item.stream || ""}` === eligibilityKey) || details?.admission.eligibility[0];
  const fullAddress = details?.address.street ? [details.address.street, details.address.postalCode].filter(Boolean).join(", ") : `${school.locality}, ${school.city}`;
  const canonicalPath = `/${city.slug}/school/${school.slug}`;
  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "School",
      name: school.name,
      alternateName: details?.alternateName || undefined,
      description: school.description,
      url: `https://dekhocampus.com${canonicalPath}`,
      address: details?.address.street ? {
        "@type": "PostalAddress",
        streetAddress: details.address.street,
        addressLocality: details.address.locality || school.locality,
        addressRegion: details.address.region || city.name,
        postalCode: details.address.postalCode || undefined,
        addressCountry: details.address.country || "IN",
      } : undefined,
      telephone: details?.contact.phones[0] || undefined,
      email: details?.contact.email || undefined,
      sameAs: details?.contact.officialWebsite ? [details.contact.officialWebsite] : undefined,
    },
    ...(details?.faqs.length ? [{
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: details.faqs.map(faq => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })),
    }] : []),
  ];

  return <SchoolPage><SEO title={`${school.name}, ${city.name}: Fees & Admission 2026-27 | DekhoSchools`} description={`${school.name} in ${school.locality}, ${city.name}. Review board, classes, published fees, admission eligibility, facilities and contact details.`} canonical={canonicalPath} jsonLd={schemas} /><main>
    <section className="relative h-72 overflow-hidden sm:h-[26rem]"><img src={schoolCampus} alt="Representative school campus" className="h-full w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-[#10243f] via-[#10243f]/45 to-transparent" /><span className="absolute right-4 top-4 rounded-full bg-slate-950/60 px-3 py-1 text-[11px] font-bold text-white/90 backdrop-blur">Representative campus image</span><div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 pb-7 text-white sm:px-6 lg:px-8"><nav className="mb-4 text-sm text-white/70"><Link to="/">Home</Link> / <Link to={`/${city.slug}`}>{city.name}</Link> / <Link to={`/${city.slug}/schools`}>Schools</Link> / {school.name}</nav><div className="flex flex-wrap items-end justify-between gap-4"><div>{school.verified && <div className="flex items-center gap-2 text-sm font-bold text-emerald-300"><BadgeCheck className="h-5 w-5" /> Verified school information</div>}<h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">{school.name}</h1>{details?.alternateName && <p className="mt-1 font-bold text-white/75">Also known as {details.alternateName}</p>}<p className="mt-2 flex max-w-3xl items-start gap-2 text-white/80"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {fullAddress}</p></div><div className="relative flex gap-2"><button onClick={toggleSaved} className="grid h-11 w-11 place-items-center rounded-xl border border-white/20 bg-white/15 backdrop-blur" aria-label={saved ? "Remove from shortlist" : "Save school"}><Heart className={saved ? "fill-[#ed5d2b] text-[#ed5d2b]" : ""} /></button><button onClick={shareSchool} className="grid h-11 w-11 place-items-center rounded-xl border border-white/20 bg-white/15 backdrop-blur" aria-label="Share school"><Share2 /></button>{shared && <span className="absolute right-0 top-12 whitespace-nowrap rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#10243f] shadow">Link copied</span>}</div></div></div></section>
    <div className="sticky top-16 z-30 border-b bg-white"><nav className="mx-auto flex max-w-7xl gap-7 overflow-auto px-4 py-4 text-sm font-extrabold text-slate-600 sm:px-6 lg:px-8">{[["overview", "Overview"], ["fees", "Fee structure"], ["admissions", "Admissions"], ["facilities", "Facilities"], ["contact", "Contact"], ["reviews", "Interest"], ["faqs", "FAQs"]].map(([id, label]) => <a key={id} href={`#${id}`} className="whitespace-nowrap hover:text-[#ed5d2b]">{label}</a>)}</nav></div>
    <div className="mx-auto grid max-w-7xl gap-7 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_350px] lg:px-8">
      <div className="space-y-7">
        <section id="overview" className="rounded-2xl border bg-white p-6"><div className="grid grid-cols-2 gap-5 sm:grid-cols-4"><Quick icon={<School />} label="School type" value={school.type} /><Quick icon={<BookOpen />} label="Board" value={school.board} /><Quick icon={<Users />} label="Student ratio" value={school.ratio} /><Quick icon={<CalendarDays />} label="Established" value={school.established ? String(school.established) : "Contact school"} /></div><div className="mt-7 border-t pt-7"><h2 className="text-2xl font-black text-[#10243f]">About {school.name}</h2><p className="mt-3 leading-7 text-slate-600">{school.description}</p>{details?.editorial.length ? <details className="mt-5 rounded-xl border bg-slate-50 p-4"><summary className="cursor-pointer font-extrabold text-[#10243f]">Read complete school information</summary><div className="mt-5 space-y-3">{details.editorial.map((block, index) => block.kind === "heading" ? <h3 key={index} className="pt-3 text-lg font-black text-[#10243f]">{block.text}</h3> : block.kind === "listItem" ? <p key={index} className="pl-5 text-sm leading-6 text-slate-600 before:mr-2 before:content-['•']">{block.text}</p> : <p key={index} className="text-sm leading-7 text-slate-600">{block.text}</p>)}</div></details> : null}</div></section>
        <section id="fees" className="rounded-2xl border bg-white p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-extrabold uppercase tracking-wider text-[#ed5d2b]">Academic year {details?.fees.academicYear || "current"}</p><h2 className="mt-1 text-2xl font-black text-[#10243f]">Fee structure</h2></div>{school.monthlyFee > 0 && <span className="rounded-xl bg-orange-50 px-4 py-2 font-extrabold text-[#ed5d2b]">Starts at {formatFee(school.monthlyFee)}/month</span>}</div>{details?.fees.classes.length ? <div className="mt-6"><label className="text-sm font-bold text-slate-600" htmlFor="fee-grade">Choose class</label><select id="fee-grade" value={feeGrade} onChange={event => setFeeGrade(event.target.value)} className="mt-2 h-11 w-full rounded-xl border bg-white px-3 font-bold sm:w-64">{details.fees.classes.map(item => <option key={item.grade}>{item.grade}</option>)}</select>{selectedFee && <div className="mt-5 overflow-hidden rounded-xl border"><div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-4 py-3"><strong>{selectedFee.grade}</strong><span className="text-xs font-bold text-slate-500">{selectedFee.validFrom && selectedFee.validThrough ? `${selectedFee.validFrom} to ${selectedFee.validThrough}` : "Validity not published"}</span></div>{selectedFee.components.length ? <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-y bg-white text-xs uppercase text-slate-400"><tr><th className="px-4 py-3">Fee type</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Frequency</th></tr></thead><tbody>{selectedFee.components.map(component => <tr key={`${component.name}-${component.frequency}`} className="border-t"><td className="px-4 py-3 font-bold">{component.name}</td><td className="px-4 py-3">{formatFee(component.amount)}</td><td className="px-4 py-3 text-slate-500">{component.frequency}</td></tr>)}</tbody></table></div> : <p className="border-t px-4 py-5 text-sm text-slate-600">A fee breakdown is not published for this class. Contact the school for current details.</p>}</div>}</div> : school.monthlyFee > 0 ? <div className="mt-6 rounded-xl border bg-slate-50 p-5"><p className="text-sm font-bold text-slate-500">Published monthly fee</p><strong className="mt-1 block text-2xl text-[#10243f]">{formatFee(school.monthlyFee)}</strong></div> : <p className="mt-5 rounded-xl bg-slate-50 p-5 text-slate-600">The fee structure is not published. Submit an enquiry for current details.</p>}</section>
        <section id="admissions" className="rounded-2xl border bg-white p-6"><h2 className="text-2xl font-black text-[#10243f]">Admissions and eligibility</h2><div className="mt-5 flex items-center gap-3 rounded-xl bg-slate-50 p-5"><span className={`h-3 w-3 rounded-full ${school.admissionOpen ? "bg-emerald-500" : "bg-amber-500"}`} /><div><strong className="block">{school.admissionStatus || (school.admissionOpen ? "Admissions open" : "Contact school")}</strong><p className="mt-1 text-sm text-slate-500">Classes offered: {school.classes}</p></div></div>{details?.admission.eligibility.length ? <div className="mt-6"><label className="text-sm font-bold text-slate-600" htmlFor="eligibility-grade">Academic year and class</label><select id="eligibility-grade" value={eligibilityKey} onChange={event => setEligibilityKey(event.target.value)} className="mt-2 h-11 w-full rounded-xl border bg-white px-3 font-bold"><option value="" disabled>Select a class</option>{details.admission.eligibility.map((item, index) => { const value = `${item.academicYear}|${item.grade}|${item.stream || ""}`; return <option key={`${value}-${index}`} value={value}>{item.academicYear} · {item.grade}{item.stream ? ` · ${item.stream}` : ""}</option>; })}</select>{selectedEligibility && <div className="mt-5 grid gap-3 sm:grid-cols-2">{Object.entries(selectedEligibility.fields).map(([key, value]) => <div key={key} className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">{key.replaceAll("_", " ")}</p><strong className="mt-1 block text-sm text-[#10243f]">{value}</strong></div>)}</div>}{details.admission.requiredDocuments.length ? <details className="mt-5 rounded-xl border p-4"><summary className="cursor-pointer font-extrabold text-[#10243f]">Documents required ({details.admission.requiredDocuments.length})</summary><div className="mt-4 grid gap-2 sm:grid-cols-2">{details.admission.requiredDocuments.map(document => <div key={document} className="flex items-center gap-2 text-sm text-slate-600"><FileText className="h-4 w-4 text-[#ed5d2b]" />{document}</div>)}</div></details> : null}<p className="mt-4 text-xs text-slate-500">Exact admission dates are available only through an authenticated school enquiry and are not inferred here.</p></div> : null}</section>
        <section id="facilities" className="rounded-2xl border bg-white p-6"><h2 className="text-2xl font-black text-[#10243f]">Campus facilities</h2>{details?.facilities.categories.length ? <div className="mt-6 space-y-6">{details.facilities.categories.map(group => <div key={group.category}><h3 className="font-black text-[#10243f]">{group.category}</h3><div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">{group.items.map(item => <div key={item.name} className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-sm font-bold"><span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${item.status === "available" ? "bg-emerald-100" : item.status === "unavailable" ? "bg-rose-100" : "bg-slate-200"}`}>{item.status === "available" ? <Check className="h-4 w-4 text-emerald-700" /> : item.status === "unavailable" ? <X className="h-4 w-4 text-rose-700" /> : <span className="text-xs text-slate-500">?</span>}</span>{item.name}</div>)}</div></div>)}</div> : school.facilities.length ? <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">{school.facilities.map(facility => <div key={facility} className="flex items-center gap-2 rounded-xl bg-slate-50 p-4 text-sm font-bold"><span className="grid h-7 w-7 place-items-center rounded-full bg-emerald-100"><Check className="h-4 w-4 text-emerald-700" /></span>{facility}</div>)}</div> : <p className="mt-5 rounded-xl bg-slate-50 p-5 text-slate-600">Facility details are not published in the local directory.</p>}</section>
        {details && <section id="contact" className="rounded-2xl border bg-white p-6"><h2 className="text-2xl font-black text-[#10243f]">Address and contact</h2><div className="mt-5 space-y-3 text-sm"><p className="flex items-start gap-3 rounded-xl bg-slate-50 p-4"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#ed5d2b]" /><span>{fullAddress}</span></p>{details.contact.phones.map(phone => <a key={phone} href={`tel:${phone.replace(/\s/g, "")}`} className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 font-bold"><Phone className="h-5 w-5 text-[#ed5d2b]" />{phone}</a>)}{details.contact.email && <a href={`mailto:${details.contact.email}`} className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 font-bold"><Mail className="h-5 w-5 text-[#ed5d2b]" />{details.contact.email}</a>}{details.contact.officialWebsite && <a href={details.contact.officialWebsite} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 font-bold text-[#ed5d2b]"><ExternalLink className="h-5 w-5" />Official school website</a>}</div></section>}
        {details && (details.achievements.awards.length > 0 || details.achievements.achievers.length > 0) && <section className="rounded-2xl border bg-white p-6"><div className="flex items-center gap-3"><Trophy className="h-7 w-7 text-amber-500" /><h2 className="text-2xl font-black text-[#10243f]">Awards and achievers</h2></div><div className="mt-5 space-y-3">{details.achievements.awards.map((award, index) => <div key={`${award.category}-${index}`} className="rounded-xl bg-amber-50 p-4"><p className="text-xs font-extrabold uppercase text-amber-700">{award.category}</p><p className="mt-1 text-sm font-bold text-[#10243f]">{award.achievement}</p></div>)}{details.achievements.achievers.map((achiever, index) => <div key={`${achiever.name}-${index}`} className="rounded-xl bg-slate-50 p-4"><strong>{achiever.name}</strong><p className="mt-1 text-sm text-slate-600">{achiever.achievement}</p></div>)}</div></section>}
        {details?.results.length ? <section className="rounded-2xl border bg-white p-6"><h2 className="text-2xl font-black text-[#10243f]">Published school results</h2><div className="mt-5 space-y-3">{details.results.map(result => <details key={result.academicYear} className="rounded-xl border p-4"><summary className="cursor-pointer font-extrabold">Academic year {result.academicYear}</summary><div className="mt-4 space-y-5">{result.tables.map((table, tableIndex) => <div key={tableIndex} className="overflow-x-auto"><table className="w-full text-left text-sm"><tbody>{table.map((row, rowIndex) => <tr key={rowIndex} className="border-t">{row.map((cell, cellIndex) => <td key={cellIndex} className={`px-3 py-2 ${rowIndex === 0 || cellIndex === 0 ? "font-bold" : ""}`}>{cell}</td>)}</tr>)}</tbody></table></div>)}</div></details>)}</div></section> : null}
        <section id="reviews" className="rounded-2xl border bg-white p-6"><h2 className="text-2xl font-black text-[#10243f]">Parent interest</h2>{school.rating > 0 ? <div className="mt-5 flex items-center gap-5"><strong className="text-5xl">{school.rating}</strong><div><div className="flex text-amber-400">★★★★★</div><p className="mt-1 text-sm text-slate-500">Based on {school.reviews} reviews</p></div></div> : <div className="mt-5 flex items-center gap-4 rounded-xl bg-orange-50 p-5"><Eye className="h-8 w-8 text-[#ed5d2b]" /><div><strong className="text-2xl text-[#10243f]">{(school.interestCount || 0).toLocaleString("en-IN")}</strong><p className="text-sm text-slate-500">parents have shown interest in this school</p></div></div>}</section>
        {details?.faqs.length ? <section id="faqs" className="rounded-2xl border bg-white p-6"><h2 className="text-2xl font-black text-[#10243f]">Frequently asked questions</h2><div className="mt-5 divide-y rounded-xl border">{details.faqs.map((faq, index) => <details key={`${faq.question}-${index}`} className="p-4"><summary className="cursor-pointer pr-4 font-extrabold text-[#10243f]">{faq.question}</summary><p className="mt-3 text-sm leading-7 text-slate-600">{faq.answer}</p></details>)}</div></section> : null}
      </div>
      <aside id="enquiry" className="scroll-mt-36"><div className="sticky top-36 rounded-2xl border bg-white p-6 shadow-xl shadow-slate-200/60"><div className="flex items-center justify-between"><span className={`rounded-full px-3 py-1 text-xs font-extrabold ${school.admissionOpen ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>{school.admissionStatus || (school.admissionOpen ? "Admissions open" : "Notify me")}</span>{school.rating > 0 && <span className="flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 font-extrabold text-emerald-700"><Star className="h-4 w-4 fill-current" />{school.rating}</span>}</div><h2 className="mt-5 text-2xl font-black">Interested in this school?</h2><p className="mt-2 text-sm leading-6 text-slate-500">Save your enquiry locally and keep the school on your admission shortlist.</p>{submitted ? <div className="mt-5 rounded-xl bg-emerald-50 p-5 text-center"><Check className="mx-auto h-8 w-8 text-emerald-600" /><strong className="mt-2 block text-emerald-800">Enquiry saved</strong><p className="mt-1 text-sm text-emerald-700">You can continue comparing schools.</p><button onClick={() => setSubmitted(false)} className="mt-4 text-sm font-extrabold text-[#ed5d2b]">Submit another</button></div> : <form onSubmit={submitEnquiry} className="mt-5 space-y-3"><input required name="parentName" className="h-12 w-full rounded-xl border px-4 outline-none focus:border-[#ed5d2b]" placeholder="Parent's name" /><input required name="mobile" inputMode="tel" pattern="[0-9+ -]{10,15}" className="h-12 w-full rounded-xl border px-4 outline-none focus:border-[#ed5d2b]" placeholder="Mobile number" /><select required name="grade" defaultValue="" className="h-12 w-full rounded-xl border px-4 outline-none"><option value="" disabled>Select class</option><option>Nursery</option><option>Class 1</option><option>Class 6</option><option>Class 10</option></select><button className="h-12 w-full rounded-xl bg-[#ed5d2b] font-extrabold text-white hover:bg-[#d94e20]">Save enquiry</button></form>}<p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-400"><Clock className="h-3.5 w-3.5" /> Stored on this device</p></div></aside>
    </div>
  </main></SchoolPage>;
}

function Quick({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div><span className="grid h-10 w-10 place-items-center rounded-xl bg-orange-50 text-[#ed5d2b]">{icon}</span><p className="mt-3 text-xs font-bold uppercase text-slate-400">{label}</p><strong className="mt-1 block text-sm">{value}</strong></div>;
}
