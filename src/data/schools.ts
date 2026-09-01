import { cityAreas } from "@/data/cityAreas";

export type SchoolAtlasFeeComponent = { name: string; amount: number; currency: string; frequency: string };
export type SchoolAtlasFeeClass = { grade: string; availability: string; validFrom: string | null; validThrough: string | null; components: SchoolAtlasFeeComponent[] };
export type SchoolAtlasEligibility = { academicYear: string; grade: string; stream: string | null; fields: Record<string, string> };
export type SchoolAtlasDetails = {
  alternateName: string | null;
  area: string;
  address: { street: string | null; locality: string | null; region: string | null; postalCode: string | null; country: string | null };
  geo: { latitude: number | null; longitude: number | null };
  contact: { phones: string[]; email: string | null; officialWebsite: string | null };
  keyStats: Record<string, string>;
  academics: Record<string, string>;
  facilities: { categories: Array<{ category: string; items: Array<{ name: string; status: "available" | "unavailable" | "unknown" }> }> };
  fees: { academicYear: string | null; currency: string; classes: SchoolAtlasFeeClass[]; notes: string[] };
  admission: { dateAccess: string; availableAcademicYears: string[]; availableGrades: string[]; requiredDocuments: string[]; eligibility: SchoolAtlasEligibility[] };
  achievements: { awards: Array<{ category: string; achievement: string }>; achievers: Array<{ name: string; achievement: string }> };
  results: Array<{ academicYear: string; text: string; tables: string[][][] }>;
  insights: { following: number | null; shortlisted: number | null; visibleText: string | null };
  editorial: Array<{ kind: "heading" | "paragraph" | "listItem"; text: string }>;
  faqs: Array<{ question: string; answer: string }>;
  media: { galleryImageCount: number; videoCount: number; hasVirtualTour: boolean };
};

export type School = {
  slug: string;
  name: string;
  locality: string;
  city: string;
  citySlug?: string;
  board: string;
  type: "Day School" | "Boarding School" | "Day Boarding School" | "Play School";
  classes: string;
  monthlyFee: number;
  rating: number;
  reviews: number;
  ratio: string;
  established: number;
  image: string;
  accent: string;
  verified?: boolean;
  admissionOpen?: boolean;
  description: string;
  facilities: string[];
  interestCount?: number;
  admissionStatus?: string;
  imported?: boolean;
  profilePath?: string;
  details?: SchoolAtlasDetails;
};


export type SchoolCity = {
  slug: string;
  name: string;
  state: string;
  schoolCount: number;
  localities: string[];
  image: string;
  directoryReady?: boolean;
};

const citySeed: Array<[string, string, string, number, string[]]> = [
  ["gurugram", "Gurugram", "Haryana", 642, ["DLF Phase 1", "Golf Course Road", "Palam Vihar", "Sector 49", "Sohna Road", "Sushant Lok"]],
  ["delhi", "Delhi", "Delhi NCR", 1798, ["Central Delhi", "Dwarka", "East Delhi", "New Delhi", "Rohini", "South Delhi"]],
  ["noida-gautam-budh-nagar", "Noida", "Uttar Pradesh", 516, ["Sector 50", "Sector 62", "Sector 93", "Sector 119", "Expressway", "Noida Extension"]],
  ["ghaziabad", "Ghaziabad", "Uttar Pradesh", 472, ["Crossings Republik", "Indirapuram", "Raj Nagar", "Vaishali", "Vasundhara", "Sahibabad"]],
  ["greater-noida-gautam-budh-nagar", "Greater Noida", "Uttar Pradesh", 286, ["Alpha 1", "Beta 2", "Knowledge Park", "Omega 1", "Techzone 4", "Yamuna Expressway"]],
  ["faridabad", "Faridabad", "Haryana", 398, ["Greater Faridabad", "NIT", "Sector 14", "Sector 21", "Sector 37", "Surajkund"]],
  ["pune", "Pune", "Maharashtra", 912, ["Baner", "Hadapsar", "Hinjawadi", "Kharadi", "Kothrud", "Wakad"]],
  ["mumbai", "Mumbai", "Maharashtra", 1104, ["Andheri", "Bandra", "Borivali", "Chembur", "Powai", "Thane West"]],
  ["navi-mumbai", "Navi Mumbai", "Maharashtra", 428, ["Airoli", "Kharghar", "Nerul", "Panvel", "Seawoods", "Vashi"]],
  ["thane", "Thane", "Maharashtra", 486, ["Ghodbunder Road", "Hiranandani Estate", "Kalyan", "Majiwada", "Pokhran Road", "Wagle Estate"]],
  ["bangalore", "Bangalore", "Karnataka", 1325, ["Electronic City", "HSR Layout", "Indiranagar", "Jayanagar", "Whitefield", "Yelahanka"]],
  ["hyderabad", "Hyderabad", "Telangana", 1068, ["Banjara Hills", "Gachibowli", "Jubilee Hills", "Kondapur", "Kukatpally", "Secunderabad"]],
  ["chennai", "Chennai", "Tamil Nadu", 1008, ["Adyar", "Anna Nagar", "ECR", "OMR", "Tambaram", "Velachery"]],
  ["kolkata", "Kolkata", "West Bengal", 782, ["Ballygunge", "Behala", "New Town", "Park Street", "Salt Lake", "Tollygunge"]],
  ["lucknow", "Lucknow", "Uttar Pradesh", 528, ["Aliganj", "Gomti Nagar", "Hazratganj", "Indira Nagar", "Jankipuram", "Sushant Golf City"]],
  ["jaipur", "Jaipur", "Rajasthan", 498, ["Ajmer Road", "C-Scheme", "Jagatpura", "Malviya Nagar", "Mansarovar", "Vaishali Nagar"]],
  ["chandigarh", "Chandigarh", "Chandigarh", 224, ["Sector 8", "Sector 16", "Sector 26", "Sector 34", "Sector 44", "Sector 47"]],
  ["mohali", "Mohali", "Punjab", 214, ["Aerocity", "Kharar", "Phase 7", "Sector 66", "Sector 70", "Sunny Enclave"]],
  ["indore", "Indore", "Madhya Pradesh", 406, ["Bicholi Mardana", "Nipania", "Rau", "Scheme 54", "Vijay Nagar", "Super Corridor"]],
  ["vadodara", "Vadodara", "Gujarat", 312, ["Alkapuri", "Gotri", "Karelibaug", "Manjalpur", "New Alkapuri", "Vasna Road"]],
  ["nagpur", "Nagpur", "Maharashtra", 386, ["Dharampeth", "Manish Nagar", "Mihan", "Pratap Nagar", "Wardha Road", "Wathoda"]],
  ["nashik", "Nashik", "Maharashtra", 294, ["College Road", "Gangapur Road", "Indira Nagar", "Nashik Road", "Panchavati", "Satpur"]],
  ["visakhapatnam", "Visakhapatnam", "Andhra Pradesh", 264, ["Dwaraka Nagar", "Gajuwaka", "Madhurawada", "MVP Colony", "Rushikonda", "Seethammadhara"]],
  ["bhopal", "Bhopal", "Madhya Pradesh", 352, ["Arera Colony", "Ayodhya Bypass", "Bawadia Kalan", "Kolar Road", "MP Nagar", "Shahpura"]],
  ["ludhiana", "Ludhiana", "Punjab", 276, ["BRS Nagar", "Civil Lines", "Dugri", "Ferozepur Road", "Model Town", "Sarabha Nagar"]],
  ["patna", "Patna", "Bihar", 384, ["Bailey Road", "Boring Road", "Danapur", "Kankarbagh", "Patliputra", "Rajendra Nagar"]],
  ["ranchi", "Ranchi", "Jharkhand", 258, ["Ashok Nagar", "Bariatu", "Harmu", "Hinoo", "Kanke", "Morabadi"]],
  ["dehradun", "Dehradun", "Uttarakhand", 318, ["Clement Town", "Dalanwala", "Mussoorie Road", "Prem Nagar", "Rajpur Road", "Sahastradhara Road"]],
  ["jodhpur", "Jodhpur", "Rajasthan", 226, ["Basni", "Chopasni Road", "Pal Road", "Ratanada", "Sardarpura", "Shastri Nagar"]],
  ["udaipur", "Udaipur", "Rajasthan", 198, ["Bhuwana", "Fatehpura", "Hiran Magri", "Pratap Nagar", "Shobhagpura", "Sukher"]],
  ["aurangabad", "Aurangabad", "Maharashtra", 224, ["Beed Bypass", "CIDCO", "Garkheda", "Jalna Road", "N-2", "Waluj"]],
  ["ahmednagar", "Ahmednagar", "Maharashtra", 172, ["Balikashram Road", "Burudgaon Road", "Kedgaon", "MIDC", "Pipeline Road", "Savedi"]],
  ["jabalpur", "Jabalpur", "Madhya Pradesh", 236, ["Adhartal", "Civil Lines", "Gorakhpur", "Madan Mahal", "Napier Town", "Vijay Nagar"]],
  ["panipat", "Panipat", "Haryana", 168, ["Assandh Road", "GT Road", "Model Town", "Sector 12", "Sector 18", "Tehsil Camp"]],
  ["sonipat", "Sonipat", "Haryana", 182, ["Atlas Road", "Kundli", "Model Town", "Murthal", "Sector 14", "TDI City"]],
  ["rohtak", "Rohtak", "Haryana", 176, ["Delhi Road", "Model Town", "Sector 1", "Sector 3", "Sunaria", "Tilak Nagar"]],
  ["bahadurgarh-jhajjar", "Bahadurgarh", "Haryana", 138, ["MIE", "Model Town", "Omaxe City", "Sector 6", "Sector 9", "Tikri Border"]],
  ["palghar", "Palghar", "Maharashtra", 154, ["Boisar", "Dahanu", "Manor", "Nalasopara", "Palghar West", "Vasai"]],
];

const cityImages = [""];

export const cities: SchoolCity[] = citySeed.map(([slug, name, state, schoolCount, cityLocalities], index) => ({
  slug,
  name,
  state,
  schoolCount,
  localities: cityAreas[slug] ?? cityLocalities,
  image: cityImages[index % cityImages.length],
  directoryReady: slug === "delhi",
}));

export const defaultCity = cities.find(city => city.slug === "delhi")!;
export const getCity = (slug?: string) => cities.find(city => city.slug === slug) || defaultCity;
export const isSchoolCitySlug = (slug?: string) => Boolean(slug && cities.some(city => city.slug === slug));
export const isSchoolExperiencePath = (pathname: string) => {
  const firstSegment = pathname.split("/").filter(Boolean)[0];
  return pathname === "/" || pathname === "/schools" || pathname.startsWith("/schools/") || pathname.startsWith("/school/") || cities.some(city => city.slug === firstSegment);
};

export function getSchoolsForCity(cityOrSlug?: SchoolCity | string): School[] {
  void cityOrSlug;
  // Non-imported cities expose discovery information only. Never manufacture
  // school identities or statistics for a public directory.
  return [];
}

export const boards = ["CBSE", "ICSE", "IB", "IGCSE", "Cambridge", "IEYC", "State Board", "Montessori"];

export const formatFee = (fee: number) => `₹${fee.toLocaleString("en-IN")}`;
