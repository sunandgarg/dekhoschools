const compareKey = (citySlug: string) => `dekhocampus_school_compare_${citySlug}`;

export function getComparedSchoolSlugs(citySlug: string): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(compareKey(citySlug)) || "[]");
    return Array.isArray(value) ? value.filter(item => typeof item === "string").slice(0, 3) : [];
  } catch {
    return [];
  }
}

export function setComparedSchoolSlugs(citySlug: string, slugs: string[]) {
  const next = [...new Set(slugs)].slice(0, 3);
  localStorage.setItem(compareKey(citySlug), JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("dekhocampus:school-compare", { detail: { citySlug, slugs: next } }));
  return next;
}

export function toggleComparedSchool(citySlug: string, schoolSlug: string) {
  const current = getComparedSchoolSlugs(citySlug);
  if (current.includes(schoolSlug)) return setComparedSchoolSlugs(citySlug, current.filter(slug => slug !== schoolSlug));
  return setComparedSchoolSlugs(citySlug, [...current, schoolSlug]);
}
