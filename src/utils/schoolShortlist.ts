const eventName = "dekhocampus:school-shortlist-changed";

const storageKey = (citySlug: string) => `dekhocampus_school_shortlist_${citySlug}`;

export function getShortlistedSchoolSlugs(citySlug: string): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey(citySlug)) || "[]");
    return Array.isArray(value) ? value.filter(item => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function toggleShortlistedSchool(citySlug: string, schoolSlug: string): string[] {
  const current = getShortlistedSchoolSlugs(citySlug);
  const next = current.includes(schoolSlug)
    ? current.filter(slug => slug !== schoolSlug)
    : [schoolSlug, ...current];
  try {
    localStorage.setItem(storageKey(citySlug), JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(eventName, { detail: { citySlug, slugs: next } }));
  } catch {
    // Saving remains optional when storage is unavailable.
  }
  return next;
}

export const schoolShortlistChangedEvent = eventName;
