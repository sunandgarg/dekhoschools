import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const sourceOrigin = process.env.SCHOOL_ATLAS_SOURCE_ORIGIN?.replace(/\/$/, "");
const city = process.env.SCHOOL_ATLAS_CITY || "Delhi";
const citySlug = process.env.SCHOOL_ATLAS_CITY_SLUG || "delhi";
const area = process.env.SCHOOL_ATLAS_AREA || "Central Delhi";
const areaSlug = process.env.SCHOOL_ATLAS_AREA_SLUG || "central-delhi";
const requestConcurrency = Math.max(1, Number.parseInt(process.env.SCHOOL_ATLAS_CONCURRENCY || "4", 10));
const requestDelay = Math.max(0, Number.parseInt(process.env.SCHOOL_ATLAS_DELAY_MS || "100", 10));
const maxSchools = Math.max(0, Number.parseInt(process.env.SCHOOL_ATLAS_MAX_SCHOOLS || "0", 10));
const fresh = process.argv.includes("--fresh");

if (!sourceOrigin) {
  throw new Error("SCHOOL_ATLAS_SOURCE_ORIGIN is required.");
}

const sourceHost = new URL(sourceOrigin).hostname.toLowerCase();
const sourceMarker = sourceHost.split(".").find(part => !["www", "com", "in", "org", "net"].includes(part)) || "";
const outputDirectory = resolve(projectRoot, "public/data/school-atlas", citySlug);
const outputFile = resolve(outputDirectory, `${areaSlug}.json`);
const profileDirectory = resolve(projectRoot, "public/data/school-profiles", citySlug);
const checkpointDirectory = resolve(projectRoot, "work/school-atlas", citySlug);
const checkpointFile = resolve(checkpointDirectory, `${areaSlug}.checkpoint.json`);
const cityDirectoryFile = resolve(projectRoot, "public/data/schools", `${citySlug}.json`);

const sleep = milliseconds => new Promise(done => setTimeout(done, milliseconds));
const compact = value => String(value ?? "").replace(/\s+/g, " ").trim();
const unique = values => [...new Set(values.filter(Boolean))];
const keyify = value => compact(value).toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
const integer = value => {
  const parsed = Number.parseInt(String(value ?? "").replace(/[^0-9-]/g, ""), 10);
  return Number.isFinite(parsed) ? parsed : null;
};

function sanitize(value) {
  if (typeof value !== "string") return value;
  let result = compact(value)
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number.parseInt(code, 10)))
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("&#39;", "'")
    .replaceAll("&nbsp;", " ");
  if (sourceHost) result = result.replace(new RegExp(`https?:\\/\\/[^\\s]*${sourceHost.replaceAll(".", "\\.")}[^\\s]*`, "gi"), "");
  if (sourceHost) result = result.replaceAll(sourceHost, "");
  if (sourceMarker) result = result.replace(new RegExp(sourceMarker, "gi"), "");
  return compact(result.replace(/\s+([,.!?;:])/g, "$1"));
}

function sanitizeDeep(value) {
  if (Array.isArray(value)) return value.map(sanitizeDeep).filter(item => item !== "" && item !== null && item !== undefined);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value)
      .filter(([key]) => !/^source(url|uri|host|name)?$/i.test(key))
      .map(([key, item]) => [key, sanitizeDeep(item)]));
  }
  return sanitize(value);
}

class CookieJar {
  cookies = new Map();

  update(headers) {
    const values = typeof headers.getSetCookie === "function" ? headers.getSetCookie() : [headers.get("set-cookie")].filter(Boolean);
    for (const value of values) {
      const pair = value.split(";", 1)[0];
      const separator = pair.indexOf("=");
      if (separator > 0) this.cookies.set(pair.slice(0, separator), pair.slice(separator + 1));
    }
  }

  header() {
    return [...this.cookies].map(([name, value]) => `${name}=${value}`).join("; ");
  }

  get(name) {
    return this.cookies.get(name) || "";
  }
}

async function request(path, { method = "GET", form, jar = new CookieJar(), referer } = {}) {
  const url = new URL(path, `${sourceOrigin}/`).toString();
  let lastError;
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      if (requestDelay) await sleep(requestDelay);
      const headers = {
        accept: "text/html,application/xhtml+xml",
        "user-agent": "Mozilla/5.0 (compatible; SchoolAtlasImporter/1.0)",
      };
      if (jar.header()) headers.cookie = jar.header();
      if (referer) headers.referer = referer;
      let body;
      if (form) {
        body = new URLSearchParams(form);
        headers["content-type"] = "application/x-www-form-urlencoded; charset=UTF-8";
        headers["x-requested-with"] = "XMLHttpRequest";
        if (jar.get("csrftoken")) headers["x-csrftoken"] = jar.get("csrftoken");
      }
      const response = await fetch(url, { method, headers, body, redirect: "follow" });
      jar.update(response.headers);
      if (!response.ok) throw new Error(`HTTP ${response.status} for ${new URL(url).pathname}`);
      return { html: await response.text(), jar, url };
    } catch (error) {
      lastError = error;
      if (attempt < 4) await sleep(attempt * 750);
    }
  }
  throw lastError;
}

function documentFrom(html) {
  return new JSDOM(html).window.document;
}

function profileSlug(href) {
  try {
    const parts = new URL(href, `${sourceOrigin}/`).pathname.split("/").filter(Boolean);
    return parts[0] === "school" ? parts[1] : "";
  } catch {
    return "";
  }
}

function parseListingCards(html) {
  const document = documentFrom(html);
  return [...document.querySelectorAll("section.item-list")].map(card => {
    const link = [...card.querySelectorAll("a[href]")].find(anchor => profileSlug(anchor.href));
    const slug = profileSlug(link?.href || "");
    if (!slug) return null;
    const labelValue = label => {
      const labelNode = [...card.querySelectorAll("span")].find(node => compact(node.textContent) === label);
      const container = labelNode?.parentElement;
      return compact(container?.querySelector(".item-val")?.textContent);
    };
    const feeText = labelValue([...card.querySelectorAll("span")].map(node => compact(node.textContent)).find(text => text.startsWith("Monthly Fees")) || "");
    const status = compact(card.querySelector(".admission-open")?.textContent) || "Contact school";
    return {
      slug,
      name: sanitize(link?.getAttribute("title") || link?.textContent),
      locality: sanitize(card.querySelector(".font-1.d-block small")?.textContent) || area,
      classes: sanitize(labelValue("Classes Offered")) || "Contact school",
      monthlyFee: (() => {
        const normalized = feeText.replaceAll(",", "").replace(/[^0-9.Kk]/g, "");
        const amount = Number.parseFloat(normalized) || 0;
        return Math.round(amount * (/k/i.test(normalized) ? 1000 : 1));
      })(),
      board: sanitize(labelValue("Board")) || "Not specified",
      ratio: sanitize(labelValue("Student Faculty Ratio")) || "Not specified",
      admissionStatus: sanitize(status),
      admissionOpen: /open|ongoing|on going/i.test(status),
      verified: Boolean(card.querySelector(".verified-detail, [alt*=Verified]")),
      interestCount: integer(card.querySelector(".count-shortlist")?.textContent) || 0,
    };
  }).filter(Boolean);
}

function parseJsonLd(document) {
  const values = [];
  for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const parsed = JSON.parse(script.textContent);
      values.push(...(Array.isArray(parsed) ? parsed : parsed?.["@graph"] || [parsed]));
    } catch {
      // Some pages contain optional malformed metadata; page sections remain authoritative.
    }
  }
  return values;
}

function sectionLabelMap(section) {
  const result = {};
  for (const item of section?.querySelectorAll(".data-list") || []) {
    const labelNode = item.querySelector("small");
    if (!labelNode) continue;
    const label = sanitize(labelNode.textContent);
    const clone = item.cloneNode(true);
    clone.querySelector("small")?.remove();
    for (const removable of clone.querySelectorAll("a, .progress, .bar-bg")) removable.remove();
    const preferred = item.querySelector(".text-big, big");
    const value = sanitize(preferred?.textContent || clone.textContent);
    if (label && value) result[keyify(label)] = value;
  }
  return result;
}

function parseKeyStats(document) {
  const result = {};
  for (const row of document.querySelectorAll("#key_school_stats_tab tr")) {
    const cells = row.querySelectorAll("td,th");
    const label = sanitize(cells[0]?.textContent);
    const value = sanitize(cells[1]?.textContent);
    if (label && value) result[keyify(label)] = value;
  }
  return result;
}

function parseFacilities(document) {
  const section = document.querySelector("#facilities_tab");
  const categories = [...(section?.querySelectorAll(".list-fc") || [])].map(group => ({
    category: sanitize(group.querySelector("h6")?.textContent),
    items: [...group.querySelectorAll("li")].map(item => ({
      name: sanitize(item.textContent),
      status: item.classList.contains("notavaiable") ? "unavailable" : item.classList.contains("avaiable") ? "available" : "unknown",
    })).filter(item => item.name),
  })).filter(group => group.category);
  const summaries = [...(section?.querySelectorAll(".fcliList") || [])].map(item => ({
    category: sanitize(item.querySelector(".fcliName strong")?.childNodes[0]?.textContent),
    available: integer(item.querySelector(".fcliName .text-muted")?.textContent?.match(/\((\d+)/)?.[1]),
    total: integer(item.querySelector(".fcliName .text-muted")?.textContent?.match(/\/(\d+)/)?.[1]),
    percentage: integer(item.querySelector(":scope > strong")?.textContent),
  })).filter(item => item.category);
  return { summaries, categories };
}

function parseAchievements(document) {
  const section = document.querySelector("#hall_of_fame_tab");
  const awards = [];
  let category = "General";
  for (const child of section?.querySelector(".data-award")?.children || []) {
    if (child.matches(".text-muted")) category = sanitize(child.textContent) || category;
    if (child.matches(".award-row")) awards.push({ category, achievement: sanitize(child.textContent) });
  }
  const achievers = [...(section?.querySelectorAll("#school-schievers-content .item") || [])].map(item => ({
    name: sanitize(item.querySelector(".font-weight-semibold")?.textContent),
    achievement: sanitize(item.querySelector(".descriptionheight")?.textContent),
  })).filter(item => item.name || item.achievement);
  return { awards, achievers };
}

function parseEditorial(document) {
  const section = [...document.querySelectorAll("section.section-ftop")]
    .find(item => !item.classList.contains("faqs") && item.querySelector("h1,h2"));
  if (!section) return [];
  return [...section.querySelectorAll("h1,h2,h3,p,li")].map(node => ({
    kind: /^H[1-3]$/.test(node.tagName) ? "heading" : node.tagName === "LI" ? "listItem" : "paragraph",
    text: sanitize(node.textContent),
  })).filter(block => block.text && block.text.length > 2);
}

function parseFaqs(document) {
  return [...document.querySelectorAll("#accordion-faqs .item-toggle")].map(item => ({
    question: sanitize(item.querySelector('[itemprop="name"]')?.textContent),
    answer: sanitize(item.querySelector('[itemprop="text"]')?.textContent),
  })).filter(item => item.question && item.answer);
}

function parseEligibilityCatalog(html, document) {
  const match = html.match(/var\s+eligibility_academic_session_data\s*=\s*(\[[\s\S]*?\]);/);
  if (match) {
    try {
      return JSON.parse(match[1].replace(/'/g, '"')).map(session => ({
        id: String(session.id),
        name: sanitize(session.session),
        classes: session.class.map(item => ({
          id: String(item.class_id),
          name: sanitize(item.class_name),
          streams: Object.entries(item.children || {}).map(([id, name]) => ({ id, name: sanitize(name) })),
        })),
      }));
    } catch {
      // Fall back to the visible controls below.
    }
  }
  const sessions = [...document.querySelectorAll("#admission_detail_eligibility_session option")].map(option => ({ id: option.value, name: sanitize(option.textContent) }));
  const classes = [...document.querySelectorAll("#admission_timeline_select option")].map(option => ({ id: option.value, name: sanitize(option.textContent), streams: [] }));
  return sessions.map(session => ({ ...session, classes }));
}

function parseEligibilityResponse(html) {
  const document = documentFrom(html);
  const fields = sectionLabelMap(document.body);
  return { fields };
}

function parseFees(html) {
  const document = documentFrom(html);
  const values = parseJsonLd(document);
  const catalog = values.flatMap(value => value?.mainEntity?.itemListElement || []).find(item => item?.["@type"] === "Offer")
    ? values.find(value => value?.mainEntity?.itemListElement)?.mainEntity
    : null;
  const offers = catalog?.itemListElement || [];
  return {
    academicYear: sanitize(catalog?.name?.match(/\d{4}-\d{4}/)?.[0]) || null,
    currency: "INR",
    classes: offers.filter(offer => offer?.["@type"] === "Offer").map(offer => ({
      grade: sanitize(offer.name?.replace(/\s+Fees Structure$/i, "")),
      availability: sanitize(String(offer.availability || "").split("/").pop()) || "Not specified",
      validFrom: sanitize(offer.validFrom) || null,
      validThrough: sanitize(offer.validThrough) || null,
      components: (offer.priceSpecification || []).map(component => ({
        name: sanitize(component.name),
        amount: Number(component.price) || 0,
        currency: sanitize(component.priceCurrency) || "INR",
        frequency: /^Total Yearly/i.test(component.name) ? "First year"
          : /^Estimated Monthly/i.test(component.name) ? "Monthly"
            : sanitize(component.description?.replace(new RegExp(`${component.name} for .*$`, "i"), "")) || "Not specified",
      })),
    })).filter(item => item.grade),
    notes: unique([...document.querySelectorAll(".notes li, .fee-notes li")].map(item => sanitize(item.textContent))),
  };
}

function parseResultResponse(html) {
  const document = documentFrom(html);
  const clone = document.body.cloneNode(true);
  for (const node of clone.querySelectorAll("script,style")) node.remove();
  return {
    text: sanitize(clone.textContent),
    tables: [...document.querySelectorAll("table")].map(table => [...table.querySelectorAll("tr")].map(row => [...row.querySelectorAll("th,td")].map(cell => sanitize(cell.textContent)))),
  };
}

async function collectEligibility({ catalog, instituteId, csrfToken, jar, referer }) {
  const jobs = catalog.flatMap(session => session.classes.flatMap(classItem => {
    const streams = classItem.streams.length ? classItem.streams : [{ id: "0", name: null }];
    return streams.map(stream => ({ session, classItem, stream }));
  }));
  return mapLimit(jobs, requestConcurrency, async ({ session, classItem, stream }) => {
    const response = await request("/institute/show-eligibility", {
      method: "POST",
      jar,
      referer,
      form: {
        institute_id: instituteId,
        asid: session.id,
        class_id: classItem.id,
        stream_id: stream.id,
        csrfmiddlewaretoken: csrfToken,
      },
    });
    return {
      academicYear: session.name,
      grade: classItem.name,
      stream: stream.name,
      ...parseEligibilityResponse(response.html),
    };
  });
}

async function collectResults(document, { instituteId, csrfToken, jar, referer }) {
  const sessions = [...document.querySelectorAll("#hall_of_result option")].map(option => ({ id: option.value, name: sanitize(option.textContent) }));
  return mapLimit(sessions, 2, async session => {
    const response = await request("/institute/show-hall-of-result", {
      method: "POST",
      jar,
      referer,
      form: { academic_session: session.id, institute_id: instituteId, csrfmiddlewaretoken: csrfToken },
    });
    return { academicYear: session.name, ...parseResultResponse(response.html) };
  });
}

async function collectProfile(listing) {
  const jar = new CookieJar();
  const profilePath = `/school/${listing.slug}/`;
  const profileResponse = await request(profilePath, { jar });
  const document = documentFrom(profileResponse.html);
  const jsonLd = parseJsonLd(document);
  const schoolLd = jsonLd.find(item => item?.["@type"] === "School") || {};
  const placeLd = jsonLd.find(item => item?.["@type"] === "Place") || {};
  const address = schoolLd.address || {};
  const instituteId = document.querySelector("#fees_detail")?.dataset.sid || document.querySelector("#admission_timeline_select")?.dataset.sid || "";
  const csrfToken = document.querySelector('input[name="csrfmiddlewaretoken"]')?.value || "";
  if (!instituteId || !csrfToken) throw new Error(`Missing public profile identifiers for ${listing.slug}`);

  const feeResponse = await request(`${profilePath}fee-structure/`, { jar, referer: profileResponse.url });
  const eligibilityCatalog = parseEligibilityCatalog(profileResponse.html, document);
  const eligibility = await collectEligibility({ catalog: eligibilityCatalog, instituteId, csrfToken, jar, referer: profileResponse.url });
  const results = await collectResults(document, { instituteId, csrfToken, jar, referer: profileResponse.url });
  const keyStats = parseKeyStats(document);
  const academics = sectionLabelMap(document.querySelector("#academics_stats_tab"));
  const websiteText = [...document.querySelectorAll("#address_tab .schoolAddress")].map(item => compact(item.textContent)).find(value => /^https?:\/\//i.test(value));
  const officialWebsite = websiteText && new URL(websiteText).hostname.toLowerCase() !== sourceHost ? websiteText : null;
  const mapHref = [...document.querySelectorAll('a[href*="google.com/maps"]')].map(anchor => anchor.href)[0] || "";
  const mapCoordinates = mapHref.match(/place\/(-?[\d.]+)\+(-?[\d.]+)/);
  const facilities = parseFacilities(document);
  const availableFacilities = facilities.categories.flatMap(group => group.items.filter(item => item.status === "available").map(item => item.name));
  const insights = document.querySelector("#insights_tab");
  const requiredDocuments = [...document.querySelectorAll("#admission_detail_and_eigibility_tab .custom-list li")].map(item => sanitize(item.textContent)).filter(Boolean);

  const profile = {
    slug: listing.slug,
    name: sanitize(schoolLd.name || listing.name),
    alternateName: sanitize(schoolLd.alternateName) || null,
    city,
    citySlug,
    area,
    areaSlug,
    locality: sanitize(address.addressLocality || listing.locality),
    address: {
      street: sanitize(address.streetAddress) || null,
      locality: sanitize(address.addressLocality) || null,
      region: sanitize(address.addressRegion) || city,
      postalCode: sanitize(address.postalCode) || null,
      country: sanitize(address.addressCountry) || "IN",
    },
    geo: {
      latitude: Number(placeLd.geo?.latitude || mapCoordinates?.[1]) || null,
      longitude: Number(placeLd.geo?.longitude || mapCoordinates?.[2]) || null,
    },
    contact: {
      phones: unique([address.telephone, ...(schoolLd.contactPoint || []).map(item => item.telephone)].flatMap(value => String(value || "").split(",")).map(sanitize)),
      email: sanitize(schoolLd.email) || null,
      officialWebsite,
    },
    verified: listing.verified,
    admissionStatus: listing.admissionStatus,
    admissionOpen: listing.admissionOpen,
    interestCount: listing.interestCount,
    keyStats,
    academics,
    facilities,
    availableFacilities,
    fees: parseFees(feeResponse.html),
    admission: {
      dateAccess: "authentication_required",
      availableAcademicYears: eligibilityCatalog.map(item => item.name),
      availableGrades: unique(eligibilityCatalog.flatMap(item => item.classes.map(classItem => classItem.name))),
      requiredDocuments,
      eligibility,
    },
    achievements: parseAchievements(document),
    results,
    insights: {
      following: integer(insights?.querySelector(".data-following")?.textContent),
      shortlisted: integer(insights?.querySelector(".data-shotlisted")?.textContent),
      visibleText: sanitize(insights?.querySelector(".data-content")?.textContent) || null,
    },
    editorial: parseEditorial(document),
    faqs: parseFaqs(document),
    media: {
      galleryImageCount: document.querySelectorAll("#galary_tab a[data-fancybox]").length,
      videoCount: document.querySelectorAll("#video_galary_tab .item").length,
      hasVirtualTour: Boolean(document.querySelector("#virtual_tour_tab [data-href]")),
    },
    directorySummary: {
      board: listing.board,
      classes: academics.classes_offered || listing.classes,
      schoolType: academics.school_format || "Day School",
      monthlyFee: listing.monthlyFee,
      studentFacultyRatio: academics.student_faculty_ratio || listing.ratio,
    },
  };
  return sanitizeDeep(profile);
}

async function mapLimit(items, limit, mapper) {
  const results = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await mapper(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

async function readCheckpoint() {
  if (fresh) return new Map();
  try {
    const value = JSON.parse(await readFile(checkpointFile, "utf8"));
    return new Map((value.schools || []).map(school => [school.slug, school]));
  } catch {
    return new Map();
  }
}

let checkpointWrites = Promise.resolve();
function persistCheckpoint(schools) {
  const snapshot = [...schools.values()].sort((a, b) => a.name.localeCompare(b.name));
  checkpointWrites = checkpointWrites.then(() => writeFile(checkpointFile, `${JSON.stringify({ schools: snapshot }, null, 2)}\n`));
  return checkpointWrites;
}

async function updateCityDirectory(profiles) {
  let directory = [];
  try {
    directory = JSON.parse(await readFile(cityDirectoryFile, "utf8"));
  } catch {
    return { updated: 0, missing: profiles.map(profile => profile.slug) };
  }
  const profileBySlug = new Map(profiles.map(profile => [profile.slug, profile]));
  let updated = 0;
  const merged = directory.map(item => {
    const profile = profileBySlug.get(item.slug);
    if (!profile) return item;
    updated += 1;
    return {
      ...item,
      name: profile.name,
      locality: profile.locality,
      board: profile.keyStats.board || item.board,
      type: profile.directorySummary.schoolType || item.type,
      classes: profile.directorySummary.classes || item.classes,
      monthlyFee: profile.directorySummary.monthlyFee || item.monthlyFee,
      ratio: profile.directorySummary.studentFacultyRatio || item.ratio,
      established: integer(profile.keyStats.year_of_establishment) || 0,
      description: profile.editorial.find(block => block.kind === "paragraph")?.text || `${profile.name} is located in ${profile.locality}, ${profile.city}.`,
      facilities: profile.availableFacilities,
      profilePath: `/data/school-profiles/${citySlug}/${profile.slug}.json`,
    };
  });
  await writeFile(cityDirectoryFile, `${JSON.stringify(merged)}\n`);
  return { updated, missing: profiles.filter(profile => !directory.some(item => item.slug === profile.slug)).map(profile => profile.slug) };
}

await mkdir(outputDirectory, { recursive: true });
await mkdir(profileDirectory, { recursive: true });
await mkdir(checkpointDirectory, { recursive: true });

const firstListing = await request(`/schools/schools-in-${areaSlug}/`);
const firstDocument = documentFrom(firstListing.html);
const totalPages = integer(firstDocument.querySelector("[data-total_page]")?.dataset.total_page) || 1;
const expectedSchoolCount = integer(firstDocument.querySelector("[data-total_record]")?.dataset.total_record) || 0;
const listingPages = await mapLimit(Array.from({ length: totalPages }, (_, index) => index + 1), Math.min(requestConcurrency, totalPages), async page => {
  const response = page === 1 ? firstListing : await request(`/schools/schools-in-${areaSlug}/?page=${page}`);
  return parseListingCards(response.html);
});
const listings = [...new Map(listingPages.flat().map(item => [item.slug, item])).values()];
if (expectedSchoolCount && listings.length !== expectedSchoolCount) {
  throw new Error(`Directory inventory mismatch: found ${listings.length}, expected ${expectedSchoolCount}`);
}
console.log(`Inventory confirmed: ${listings.length} schools across ${totalPages} pages.`);

const completed = await readCheckpoint();
const allPending = listings.filter(item => !completed.has(item.slug));
const pending = maxSchools ? allPending.slice(0, maxSchools) : allPending;
console.log(`Resuming with ${completed.size} complete and ${allPending.length} pending profiles.`);

await mapLimit(pending, Math.min(2, requestConcurrency), async (listing, index) => {
  const profile = await collectProfile(listing);
  completed.set(profile.slug, profile);
  await persistCheckpoint(completed);
  console.log(`${completed.size}/${listings.length} complete: ${profile.name} (${index + 1}/${pending.length} this run)`);
});
await checkpointWrites;

if (completed.size !== listings.length) {
  console.log(`Checkpoint saved with ${completed.size}/${listings.length} profiles. Run again without SCHOOL_ATLAS_MAX_SCHOOLS to finish the area export.`);
  process.exit(0);
}

const schools = listings.map(item => completed.get(item.slug)).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name));
const localities = unique(schools.map(school => school.locality)).sort((a, b) => a.localeCompare(b));
const dataset = sanitizeDeep({
  schemaVersion: 1,
  dataset: "School Atlas",
  refreshedAt: new Date().toISOString(),
  scope: { city, citySlug, area, areaSlug, expectedSchoolCount, recordCount: schools.length, localities },
  schools,
});
const serialized = `${JSON.stringify(dataset, null, 2)}\n`;
const forbidden = [sourceHost, sourceMarker].filter(Boolean);
for (const marker of forbidden) {
  if (serialized.toLowerCase().includes(marker.toLowerCase())) throw new Error(`Blocked source marker leaked into export: ${marker}`);
}
await writeFile(outputFile, serialized);
await Promise.all(schools.map(profile => writeFile(resolve(profileDirectory, `${profile.slug}.json`), `${JSON.stringify(profile)}\n`)));
const integration = await updateCityDirectory(schools);

const summary = {
  area,
  records: schools.length,
  localities: localities.length,
  profilesWithFees: schools.filter(school => school.fees.classes.length).length,
  eligibilityRows: schools.reduce((sum, school) => sum + school.admission.eligibility.length, 0),
  profilesWithContacts: schools.filter(school => school.contact.email || school.contact.phones.length || school.contact.officialWebsite).length,
  profilesWithFacilities: schools.filter(school => school.facilities.categories.length).length,
  profilesWithEditorial: schools.filter(school => school.editorial.length).length,
  profilesWithFaqs: schools.filter(school => school.faqs.length).length,
  cityDirectoryUpdated: integration.updated,
  cityDirectoryMissing: integration.missing,
  outputFile: outputFile.replace(`${projectRoot}/`, ""),
};
console.log(JSON.stringify(summary, null, 2));
