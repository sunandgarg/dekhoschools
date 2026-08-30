import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const sourceOrigin = process.env.SCHOOL_ATLAS_SOURCE_ORIGIN?.replace(/\/$/, "");
if (!sourceOrigin) throw new Error("SCHOOL_ATLAS_SOURCE_ORIGIN is required.");
const schoolsSource = await readFile(resolve(projectRoot, "src/data/schools.ts"), "utf8");
const citySeedSource = schoolsSource.slice(schoolsSource.indexOf("const citySeed"), schoolsSource.indexOf("const cityImages"));
const cities = [...citySeedSource.matchAll(/^\s*\["([^"]+)",\s*"([^"]+)",\s*"[^"]+",\s*\d+,\s*\[/gm)].map(([, slug, name]) => ({ slug, name }));

const decode = (value) => value
  .replaceAll("&amp;", "&")
  .replaceAll("&#39;", "'")
  .replaceAll("&quot;", '"')
  .replaceAll("&nbsp;", " ")
  .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)))
  .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number.parseInt(code, 10)))
  .replace(/\s+/g, " ")
  .trim();

const unique = (items, key = (item) => item.toLowerCase()) => {
  const seen = new Set();
  return items.filter((item) => {
    const itemKey = key(item);
    if (!itemKey || seen.has(itemKey)) return false;
    seen.add(itemKey);
    return true;
  });
};

const getSection = (html, id) => {
  const start = html.indexOf(`id="${id}"`);
  if (start < 0) return "";
  const end = html.indexOf("</section>", start);
  return html.slice(start, end < 0 ? html.length : end);
};

async function fetchCity({ slug, name }) {
  const url = `${sourceOrigin}/${slug}/`;
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (compatible; DekhoSchoolsDataAudit/1.0)" } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const html = await response.text();
      const popularAreaSection = getSection(html, "popularareas");
      const popularLocalitySection = getSection(html, "popularLocalities");
      const mostViewedSection = getSection(html, "mostviewedschool");

      const popularAreas = unique([...popularAreaSection.matchAll(/<span class="ellipsis font-weight-semibold">([^<]+)<\/span>/g)].map(match => decode(match[1]))).slice(0, 8);
      const popularLocalities = unique([...popularLocalitySection.matchAll(/<h5 class="text-center mb-0">([^<]+)<\/h5>/g)].map(match => decode(match[1]))).slice(0, 8);
      const mostViewedSchools = unique(
        [...mostViewedSection.matchAll(/<a href="(https?:\/\/[^"/]+\/school\/[^"]+)"[^>]*>\s*<img[^>]*data-src="([^"]+)"[^>]*alt="([^"]+)"/g)]
          .map(([, sourceUrl, image, schoolName]) => ({ name: decode(schoolName), image, sourceUrl })),
        item => item.sourceUrl.toLowerCase(),
      ).slice(0, 10);

      return { slug, name, popularAreas, popularLocalities, mostViewedSchools };
    } catch (error) {
      lastError = error;
      await new Promise(resolveWait => setTimeout(resolveWait, attempt * 600));
    }
  }
  throw new Error(`${name}: ${lastError?.message || "request failed"}`);
}

const results = [];
for (let index = 0; index < cities.length; index += 4) {
  const batch = await Promise.all(cities.slice(index, index + 4).map(fetchCity));
  results.push(...batch);
  console.log(`Scanned ${Math.min(index + 4, cities.length)}/${cities.length} city homepages`);
}

const discovery = Object.fromEntries(results.map(result => [result.slug, {
  popularAreas: result.popularAreas,
  popularLocalities: result.popularLocalities,
  mostViewedSchools: result.mostViewedSchools.map(school => ({
    name: school.name,
    slug: school.sourceUrl.split("/").filter(Boolean).pop(),
  })),
}]));

const auditDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
const generated = `// City homepage discovery data refreshed on ${auditDate}.\n` +
  `export type FeaturedSchool = { name: string; slug: string };\n` +
  `export type CityHomepageDiscovery = { popularAreas: string[]; popularLocalities: string[]; mostViewedSchools: FeaturedSchool[] };\n\n` +
  `export const cityHomepageDiscovery: Record<string, CityHomepageDiscovery> = ${JSON.stringify(discovery, null, 2)};\n`;

await writeFile(resolve(projectRoot, "src/data/cityHomepageDiscovery.ts"), generated);

const totals = results.reduce((summary, result) => ({
  popularAreas: summary.popularAreas + result.popularAreas.length,
  popularLocalities: summary.popularLocalities + result.popularLocalities.length,
  mostViewedSchools: summary.mostViewedSchools + result.mostViewedSchools.length,
}), { popularAreas: 0, popularLocalities: 0, mostViewedSchools: 0 });

console.log(JSON.stringify({ cities: results.length, totals, empty: results.filter(result => !result.popularAreas.length && !result.popularLocalities.length && !result.mostViewedSchools.length).map(result => result.name) }, null, 2));
