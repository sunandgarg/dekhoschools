import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const sourceOrigin = process.env.SCHOOL_ATLAS_SOURCE_ORIGIN?.replace(/\/$/, "");
if (!sourceOrigin) throw new Error("SCHOOL_ATLAS_SOURCE_ORIGIN is required.");
const baseUrl = `${sourceOrigin}/schools`;
const cityName = "Delhi";
const citySlug = "delhi";
const listingPaths = {
  all: "schools-in-delhi",
  "Day School": "day-schools-in-delhi",
  "Boarding School": "boarding-schools-in-delhi",
  "Day Boarding School": "day-boarding-schools-in-delhi",
  "Play School": "play-schools-in-delhi",
};

const decode = (value = "") => value
  .replaceAll("&amp;", "&")
  .replaceAll("&#39;", "'")
  .replaceAll("&quot;", '"')
  .replaceAll("&nbsp;", " ")
  .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)))
  .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number.parseInt(code, 10)))
  .replace(/<[^>]+>/g, " ")
  .replace(/\s+/g, " ")
  .trim();

const capture = (html, pattern) => decode(html.match(pattern)?.[1]);

async function fetchText(url) {
  let lastError;
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (compatible; DekhoSchoolsCatalogImport/1.0)" } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.text();
    } catch (error) {
      lastError = error;
      await new Promise(resolveWait => setTimeout(resolveWait, attempt * 700));
    }
  }
  throw lastError;
}

function parseFee(value) {
  const normalized = value.replaceAll(",", "").replace(/[^0-9.Kk]/g, "");
  if (!normalized) return 0;
  const multiplier = /k/i.test(normalized) ? 1000 : 1;
  return Math.round(Number.parseFloat(normalized) * multiplier) || 0;
}

function parseCards(html) {
  const cards = html.match(/<section class="item-list[\s\S]*?<\/section>/g) ?? [];
  return cards.map((card) => {
    const profileMatch = card.match(/<a class="h4 text-blue m-0" href="(?:https?:\/\/[^"/]+)?\/school\/([^/]+)\/" title="([^"]+)"/);
    if (!profileMatch) return null;
    const [, slug, rawName] = profileMatch;
    const classes = capture(card, /Classes Offered<\/span>\s*<span class="item-val font-weight-semibold">([\s\S]*?)<\/span>/);
    const feeText = capture(card, /Monthly Fees[\s\S]{0,500}?<span class="item-val font-weight-semibold">(?:<span[^>]*><\/span>)?([^<]*)<\/span>/);
    const boardValue = capture(card, />Board<\/span>\s*<span class="item-val font-weight-semibold">([\s\S]*?)<\/span>/);
    const board = boardValue && boardValue !== "-" ? boardValue : "Not specified";
    const ratio = capture(card, /Student Faculty Ratio<\/span>\s*<span class="item-val font-weight-semibold">([\s\S]*?)<\/span>/) || "Not specified";
    const admissionStatus = capture(card, /<div class="admission-open[^>]*">\s*<span[^>]*>([^<]+)<\/span>/);
    return {
      slug,
      name: decode(rawName),
      locality: capture(card, /<span class="font-1 d-block"><small>([^<]+)<\/small>/) || cityName,
      city: cityName,
      citySlug,
      board,
      type: "Day School",
      classes: classes || "Contact school",
      monthlyFee: parseFee(feeText),
      ratio,
      image: "",
      verified: card.includes("verified-detail"),
      admissionOpen: /on going|open/i.test(admissionStatus),
      admissionStatus: admissionStatus || "Contact school",
      interestCount: Number.parseInt(card.match(/class="count-shortlist">(\d+)/)?.[1] ?? "0", 10),
    };
  }).filter(Boolean);
}

async function getListingMeta(path) {
  const html = await fetchText(`${baseUrl}/${path}/`);
  const totalPages = Number.parseInt(html.match(/data-total_page="(\d+)"/)?.[1] ?? "1", 10);
  const totalRecords = Number.parseInt(html.match(/data-total_record="(\d+)"/)?.[1] ?? String(parseCards(html).length), 10);
  return { html, totalPages, totalRecords };
}

async function fetchListing(path, label) {
  const meta = await getListingMeta(path);
  const pages = Array.from({ length: meta.totalPages }, (_, index) => index + 1);
  const pageResults = [];
  for (let index = 0; index < pages.length; index += 8) {
    const batch = pages.slice(index, index + 8);
    const htmlPages = await Promise.all(batch.map(page => page === 1 ? meta.html : fetchText(`${baseUrl}/${path}/?page=${page}`)));
    pageResults.push(...htmlPages.flatMap(parseCards));
    console.log(`${label}: ${Math.min(index + 8, pages.length)}/${pages.length} pages`);
  }
  const unique = [...new Map(pageResults.map(school => [school.slug, school])).values()];
  console.log(`${label}: ${unique.length}/${meta.totalRecords} unique records`);
  return unique;
}

const allSchools = await fetchListing(listingPaths.all, "All schools");
const categorySets = new Map();
for (const [type, path] of Object.entries(listingPaths)) {
  if (type === "all") continue;
  const schools = await fetchListing(path, type);
  categorySets.set(type, new Set(schools.map(school => school.slug)));
}

const typePriority = ["Play School", "Boarding School", "Day Boarding School", "Day School"];
for (const school of allSchools) {
  school.type = typePriority.find(type => categorySets.get(type)?.has(school.slug)) || (/Play Group|Pre-Nursery/i.test(school.classes) && !/Class [1-9]/i.test(school.classes) ? "Play School" : "Day School");
}

allSchools.sort((a, b) => b.interestCount - a.interestCount || a.name.localeCompare(b.name));

const outputDirectory = resolve(projectRoot, "public/data/schools");
await mkdir(outputDirectory, { recursive: true });
await writeFile(resolve(outputDirectory, "delhi.json"), `${JSON.stringify(allSchools)}\n`);

const summary = {
  city: cityName,
  records: allSchools.length,
  withFees: allSchools.filter(school => school.monthlyFee > 0).length,
  verified: allSchools.filter(school => school.verified).length,
  admissionOpen: allSchools.filter(school => school.admissionOpen).length,
  categories: Object.fromEntries(typePriority.map(type => [type, allSchools.filter(school => school.type === type).length])),
  boards: Object.fromEntries([...new Set(allSchools.map(school => school.board))].sort().map(board => [board, allSchools.filter(school => school.board === board).length])),
};

console.log(JSON.stringify(summary, null, 2));
