import { Department } from "./types";

export const DEPARTMENTS: Department[] = [
  {
    id: "d_registrar",
    name: { en: "Registrar, Municipal Council Satna", hi: "पंजीयक, नगर पालिका परिषद सतना" },
    short: { en: "Registrar Satna", hi: "पंजीयक सतना" },
    level: "state",
    state: "Madhya Pradesh",
  },
  {
    id: "d_mowcd",
    name: { en: "Ministry of Women & Child Development", hi: "महिला एवं बाल विकास मंत्रालय" },
    short: { en: "WCD (Central)", hi: "महिला-बाल विकास (केंद्र)" },
    level: "central",
  },
  {
    id: "d_mohfw",
    name: { en: "Ministry of Health & Family Welfare", hi: "स्वास्थ्य एवं परिवार कल्याण मंत्रालय" },
    short: { en: "Health (Central)", hi: "स्वास्थ्य (केंद्र)" },
    level: "central",
  },
  {
    id: "d_mp_wcd",
    name: { en: "MP Women & Child Development Dept.", hi: "मप्र महिला एवं बाल विकास विभाग" },
    short: { en: "WCD Madhya Pradesh", hi: "महिला-बाल विकास मप्र" },
    level: "state",
    state: "Madhya Pradesh",
  },
  {
    id: "d_mp_fcs",
    name: { en: "MP Food & Civil Supplies Dept.", hi: "मप्र खाद्य एवं आपूर्ति विभाग" },
    short: { en: "F&CS Madhya Pradesh", hi: "खाद्य एवं आपूर्ति मप्र" },
    level: "state",
    state: "Madhya Pradesh",
  },
  {
    id: "d_epfo",
    name: { en: "Employees' Provident Fund Organisation", hi: "कर्मचारी भविष्य निधि संगठन" },
    short: { en: "EPFO", hi: "ईपीएफओ" },
    level: "central",
  },
  {
    id: "d_eshram",
    name: { en: "e-Shram · Ministry of Labour & Employment", hi: "e-श्रम · श्रम एवं रोज़गार मंत्रालय" },
    short: { en: "e-Shram (Central)", hi: "e-श्रम (केंद्र)" },
    level: "central",
  },
  {
    id: "d_uidai",
    name: { en: "UIDAI · Aadhaar", hi: "यूआईडीएआई · आधार" },
    short: { en: "UIDAI (Central)", hi: "यूआईडीएआई (केंद्र)" },
    level: "central",
  },
  {
    id: "d_mp_urban",
    name: { en: "MP Urban Administration & Development", hi: "मप्र शहरी प्रशासन एवं विकास" },
    short: { en: "Urban Admin MP", hi: "शहरी प्रशासन मप्र" },
    level: "state",
    state: "Madhya Pradesh",
  },
  {
    id: "d_mp_sj",
    name: { en: "MP Social Justice & Empowerment", hi: "मप्र सामाजिक न्याय एवं अधिकारिता" },
    short: { en: "Social Justice MP", hi: "सामाजिक न्याय मप्र" },
    level: "state",
    state: "Madhya Pradesh",
  },
  {
    id: "d_mnre",
    name: { en: "Ministry of New & Renewable Energy", hi: "नवीन एवं नवीकरणीय ऊर्जा मंत्रालय" },
    short: { en: "MNRE (Central)", hi: "एमएनआरई (केंद्र)" },
    level: "central",
  },
  {
    id: "d_moafo",
    name: { en: "Ministry of Agriculture & Farmers Welfare", hi: "कृषि एवं किसान कल्याण मंत्रालय" },
    short: { en: "Agriculture (Central)", hi: "कृषि मंत्रालय (केंद्र)" },
    level: "central",
  },
  {
    id: "d_mohua",
    name: { en: "Ministry of Housing & Urban Affairs", hi: "आवासन एवं शहरी कार्य मंत्रालय" },
    short: { en: "MoHUA (Central)", hi: "एमओएचयूए (केंद्र)" },
    level: "central",
  },
  {
    id: "d_msme",
    name: { en: "Ministry of MSME", hi: "सूक्ष्म, लघु एवं मध्यम उद्यम मंत्रालय" },
    short: { en: "MSME (Central)", hi: "एमएसएमई (केंद्र)" },
    level: "central",
  },
];

export const DEPT_BY_ID: Record<string, Department> = Object.fromEntries(
  DEPARTMENTS.map((d) => [d.id, d])
);
