import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const projectRoot = resolve(import.meta.dirname, "..");
const failures = [];
const assert = (condition, message) => { if (!condition) failures.push(message); };

const directoryPath = resolve(projectRoot, "public/data/schools/delhi.json");
const directory = JSON.parse(readFileSync(directoryPath, "utf8"));
const slugs = new Set(directory.map(school => school.slug));
const rich = directory.filter(school => school.profilePath);

assert(directory.length === 1798, `Delhi directory has ${directory.length} records; expected 1798`);
assert(slugs.size === directory.length, "Delhi directory contains duplicate slugs");
assert(directory.every(school => !school.details), "Delhi directory must not embed rich profiles");
assert(rich.length === 40, `Delhi directory exposes ${rich.length} rich profiles; expected 40`);
assert(directory.every(school => school.name && school.slug && school.citySlug === "delhi"), "Delhi directory contains an incomplete identity record");

let eligibilityRows = 0;
for (const school of rich) {
  const profilePath = resolve(projectRoot, "public", school.profilePath.replace(/^\//, ""));
  assert(existsSync(profilePath), `Missing rich profile file for ${school.slug}`);
  if (!existsSync(profilePath)) continue;
  const profile = JSON.parse(readFileSync(profilePath, "utf8"));
  assert(profile.slug === school.slug, `Profile slug mismatch for ${school.slug}`);
  assert(profile.address?.street, `Missing street address for ${school.slug}`);
  assert(profile.fees?.classes?.length, `Missing fee classes for ${school.slug}`);
  assert(profile.facilities?.categories?.length, `Missing facilities for ${school.slug}`);
  assert(profile.faqs?.length, `Missing FAQs for ${school.slug}`);
  eligibilityRows += profile.admission?.eligibility?.length || 0;
}
assert(eligibilityRows === 650, `Rich profiles contain ${eligibilityRows} eligibility rows; expected 650`);

const tracked = spawnSync("git", ["ls-files", "-z"], { cwd: projectRoot, encoding: "utf8" });
assert(tracked.status === 0, "Unable to enumerate tracked files for the provenance scan");
const forbidden = ["uni" + "apply", "images." + "uni" + "apply", "cdn." + "uni" + "apply"];
for (const relativePath of tracked.stdout.split("\0").filter(Boolean)) {
  if (relativePath.startsWith("public/data/school-profiles/") || relativePath.startsWith("public/data/school-atlas/") || /\.(?:ts|tsx|js|mjs|json|md|html|txt)$/i.test(relativePath)) {
    const absolutePath = resolve(projectRoot, relativePath);
    if (!existsSync(absolutePath)) continue;
    const content = readFileSync(absolutePath, "utf8").toLowerCase();
    for (const marker of forbidden) assert(!content.includes(marker), `Blocked provenance marker found in ${relativePath}`);
  }
}

const appSource = readFileSync(resolve(projectRoot, "src/App.tsx"), "utf8");
assert(appSource.includes('<Navigate to="/delhi/schools" replace />'), "The default school directory does not redirect to Delhi");
assert(!appSource.includes('/chennai/schools" replace'), "A legacy Chennai default redirect is still active");

if (failures.length) {
  console.error(failures.map(message => `- ${message}`).join("\n"));
  process.exit(1);
}

console.log(`School production data passed: ${directory.length} Delhi records, ${rich.length} rich profiles, ${eligibilityRows} eligibility rows.`);
