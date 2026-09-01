import { useEffect, useState } from "react";
import { getSchoolsForCity, type School, type SchoolCity } from "@/data/schools";

type ImportedSchool = Pick<School, "slug" | "name" | "locality" | "city" | "citySlug" | "board" | "type" | "classes" | "monthlyFee" | "ratio" | "image" | "verified" | "admissionOpen"> & {
  admissionStatus: string;
  interestCount: number;
  established?: number;
  description?: string;
  facilities?: string[];
  profilePath?: string;
  details?: School["details"];
};

const importedCities = new Set(["delhi"]);
const directoryCache = new Map<string, Promise<ImportedSchool[]>>();
const accents = ["from-emerald-500 to-teal-700", "from-violet-500 to-indigo-700", "from-amber-500 to-orange-700", "from-sky-500 to-blue-700"];

function normalizeImportedSchool(school: ImportedSchool, index: number): School {
  return {
    ...school,
    image: "",
    board: school.board === "State board" ? "State Board" : school.board,
    rating: 0,
    reviews: 0,
    established: school.established || 0,
    accent: accents[index % accents.length],
    description: school.description || `${school.name} is a ${school.type.toLowerCase()} in ${school.locality}, ${school.city}. Review its published classes, board, monthly fee and admission status, then contact the school for current details.`,
    facilities: school.facilities || [],
    interestCount: school.interestCount,
    admissionStatus: school.admissionStatus,
    imported: true,
  };
}

export function useSchoolDirectory(city: SchoolCity) {
  const hasImportedDirectory = importedCities.has(city.slug);
  const [schools, setSchools] = useState<School[]>(() => hasImportedDirectory ? [] : getSchoolsForCity(city));
  const [loading, setLoading] = useState(hasImportedDirectory);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    if (!importedCities.has(city.slug)) {
      setSchools(getSchoolsForCity(city));
      setLoading(false);
      setError("");
      return () => { cancelled = true; };
    }

    setLoading(true);
    setError("");
    const request = directoryCache.get(city.slug) || fetch(`/data/schools/${city.slug}.json`)
      .then(response => {
        if (!response.ok) throw new Error(`School directory returned ${response.status}`);
        return response.json() as Promise<ImportedSchool[]>;
      });
    directoryCache.set(city.slug, request);
    request
      .then(records => {
        if (!cancelled) setSchools(records.map(normalizeImportedSchool));
      })
      .catch(reason => {
        if (!cancelled) {
          setSchools([]);
          setError(reason instanceof Error ? reason.message : "Unable to load the school directory");
        }
      })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [city]);

  return { schools, loading, error, hasImportedDirectory };
}

export function useSchoolProfile(profilePath?: string) {
  const [result, setResult] = useState<{ path?: string; details?: School["details"]; loading: boolean }>({ loading: false });

  useEffect(() => {
    let cancelled = false;
    if (!profilePath) {
      setResult({ loading: false });
      return () => { cancelled = true; };
    }
    setResult({ path: profilePath, loading: true });
    fetch(profilePath)
      .then(response => {
        if (!response.ok) throw new Error(`School profile returned ${response.status}`);
        return response.json() as Promise<School["details"]>;
      })
      .then(profile => { if (!cancelled) setResult({ path: profilePath, details: profile, loading: false }); })
      .catch(() => { if (!cancelled) setResult({ path: profilePath, loading: false }); });
    return () => { cancelled = true; };
  }, [profilePath]);

  return result.path === profilePath
    ? { details: result.details, loading: result.loading }
    : { details: undefined, loading: Boolean(profilePath) };
}
