import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const projectRoot = resolve(import.meta.dirname, "..");
const atlasRoot = resolve(projectRoot, "public/data/school-atlas");
const directoryRoot = resolve(projectRoot, "public/data/schools");
const profileRoot = resolve(projectRoot, "public/data/school-profiles");

const cityDirectories = await readdir(atlasRoot, { withFileTypes: true });
const summary = [];

for (const cityDirectory of cityDirectories.filter(entry => entry.isDirectory())) {
  const citySlug = cityDirectory.name;
  const areaFiles = (await readdir(resolve(atlasRoot, citySlug))).filter(file => file.endsWith(".json"));
  const profiles = new Map();

  for (const areaFile of areaFiles) {
    const dataset = JSON.parse(await readFile(resolve(atlasRoot, citySlug, areaFile), "utf8"));
    for (const school of dataset.schools || []) {
      if (!school?.slug) throw new Error(`${citySlug}/${areaFile} contains a school without a slug`);
      if (profiles.has(school.slug)) throw new Error(`Duplicate rich profile: ${citySlug}/${school.slug}`);
      profiles.set(school.slug, school);
    }
  }

  const directoryPath = resolve(directoryRoot, `${citySlug}.json`);
  const directory = JSON.parse(await readFile(directoryPath, "utf8"));
  const directorySlugs = new Set(directory.map(school => school.slug));
  const missing = [...profiles.keys()].filter(slug => !directorySlugs.has(slug));
  if (missing.length) throw new Error(`${citySlug} directory is missing ${missing.length} rich profile(s)`);

  const cityProfileRoot = resolve(profileRoot, citySlug);
  await mkdir(cityProfileRoot, { recursive: true });
  for (const [slug, profile] of profiles) {
    await writeFile(resolve(cityProfileRoot, `${slug}.json`), `${JSON.stringify(profile)}\n`);
  }

  const publicDirectory = directory.map(school => {
    const { details: _details, profilePath: _profilePath, ...summaryRecord } = school;
    return profiles.has(school.slug)
      ? { ...summaryRecord, profilePath: `/data/school-profiles/${citySlug}/${school.slug}.json` }
      : summaryRecord;
  });
  await writeFile(directoryPath, `${JSON.stringify(publicDirectory)}\n`);
  summary.push({ city: citySlug, directoryRecords: directory.length, richProfiles: profiles.size });
}

console.log(JSON.stringify(summary, null, 2));
