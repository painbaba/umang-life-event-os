import { useApp } from "@/store/useApp";
import { Bi, Lang } from "@/data/types";

export type TxKey = keyof typeof UI;

export const UI = {
  appName: { en: "Life Event OS", hi: "लाइफ इवेंट OS" },
  banner: {
    en: "Concept demo — not an official government product",
    hi: "कॉन्सेप्ट डेमो — कोई आधिकारिक सरकारी उत्पाद नहीं",
  },
  navHome: { en: "Home", hi: "होम" },
  navJourneys: { en: "Journeys", hi: "यात्राएँ" },
  navDocs: { en: "Documents", hi: "दस्तावेज़" },
  navHelp: { en: "Help", hi: "सहायता" },
  loginKicker: { en: "Life Event OS", hi: "लाइफ इवेंट OS" },
  loginTitle: {
    en: "One login. Every life event.",
    hi: "एक लॉगिन। हर जीवन-घटना।",
  },
  loginSub: {
    en: "Guided journeys across central and state services. Nothing gets retyped.",
    hi: "केंद्र और राज्य सेवाओं में सुझाई गई यात्राएँ। कुछ भी दोबारा नहीं भरना पड़ेगा।",
  },
  loginCta: {
    en: "Enter as demo citizen (Priya Sharma)",
    hi: "डेमो नागरिक के रूप में जुड़ें (प्रिया शर्मा)",
  },
  or: { en: "or sign in manually", hi: "या मैन्युअली साइन इन करें" },
  phone: { en: "Phone number", hi: "मोबाइल नंबर" },
  mpin: { en: "6-digit MPIN", hi: "6-अंकों का MPIN" },
  demoCreds: { en: "Demo credentials", hi: "डेमो क्रेडेंशियल" },
  signIn: { en: "Sign in", hi: "साइन इन" },
  wrongMpin: {
    en: "Wrong MPIN. Demo MPIN is printed above.",
    hi: "गलत MPIN। डेमो MPIN ऊपर लिखा है।",
  },
  wrongPhone: {
    en: "Unknown number. Demo phone is printed above.",
    hi: "अज्ञात नंबर। डेमो नंबर ऊपर लिखा है।",
  },
  homeHero: {
    en: "What's happening in your life?",
    hi: "आपके जीवन में क्या हो रहा है?",
  },
  homeHeroSub: {
    en: "Pick an event. We'll chain every department for you.",
    hi: "एक घटना चुनें। हम हर विभाग को आपके लिए जोड़ देंगे।",
  },
  start: { en: "START", hi: "शुरू करें" },
  resume: { en: "RESUME", hi: "जारी रखें" },
  viewPlan: { en: "VIEW PLAN", hi: "योजना देखें" },
  previewTag: { en: "PREVIEW", hi: "झलक" },
  comingToast: {
    en: "Coming in the full OS — this demo deep-dives two journeys.",
    hi: "पूरे OS में आ रहा है — यह डेमो दो यात्राओं की गहराई दिखाता है।",
  },
  trendingTitle: { en: "Trending in your district", hi: "आपके ज़िले में ट्रेंडिंग" },
  trendingSub: {
    en: "Directories give you doors. We give you paths.",
    hi: "डायरेक्टरी दरवाज़े देती है। हम रास्ता देते हैं।",
  },
  trendingInfo: { en: "INFO", hi: "जानकारी" },
  journeysTitle: { en: "Your journeys", hi: "आपकी यात्राएँ" },
  journeysEmpty: {
    en: "Start a life event from Home and it will appear here.",
    hi: "होम से कोई जीवन-घटना शुरू करें, वह यहाँ दिखेगी।",
  },
  stepOf: { en: "Step {x} of {n}", hi: "{n} में से चरण {x}" },
  mapMinutes: { en: "~{min} min total", hi: "कुल ~{min} मिनट" },
  mapDocsPulled: {
    en: "{n} documents already pulled from DigiLocker",
    hi: "{n} दस्तावेज़ पहले से डिजिलॉकर से लिए गए",
  },
  lockedTooltip: {
    en: "Finish the previous step first",
    hi: "पहले पिछला चरण पूरा करें",
  },
  pillLocked: { en: "Locked", hi: "बंद" },
  pillNotStarted: { en: "Not started", hi: "शुरू नहीं हुआ" },
  pillInProgress: { en: "In progress", hi: "चल रहा है" },
  pillActionNeeded: { en: "Action needed", hi: "आपकी कार्रवाई चाहिए" },
  pillSubmitted: { en: "Submitted", hi: "जमा हो गया" },
  pillApproved: { en: "Approved", hi: "स्वीकृत" },
  pillExternalPending: { en: "External pending", hi: "बाहरी सत्यापन लंबित" },
  central: { en: "CENTRAL", hi: "केंद्र" },
  state: { en: "STATE", hi: "राज्य" },
  estMin: { en: "~{min} min", hi: "~{min} मिनट" },
  slaDays: { en: "Typically {d} days", hi: "आमतौर पर {d} दिन" },
  consentTitle: { en: "Pull from your DigiLocker?", hi: "डिजिलॉकर से जानकारी लें?" },
  consentBody: {
    en: "Life Event OS wants to pull these documents once. Shared per-service, revoke anytime.",
    hi: "लाइफ इवेंट OS इन दस्तावेज़ों को एक बार लेना चाहता है। प्रति-सेवा साझा, कभी भी वापस लें।",
  },
  consentPurpose: {
    en: "Purpose: verify identity & address for this service only",
    hi: "उद्देश्य: केवल इस सेवा हेतु पहचान व पता सत्यापन",
  },
  consentExpiry: { en: "Consent expires in 12 months", hi: "सहमति 12 महीने में समाप्त" },
  allowContinue: { en: "Allow & continue", hi: "अनुमति दें और आगे बढ़ें" },
  deny: { en: "No thanks — type it myself", hi: "नहीं, मैं खुद भरूँगा/गी" },
  manualHint: {
    en: "Typed once, saved to your demo profile.",
    hi: "एक बार टाइप करें, आपकी डेमो प्रोफ़ाइल में सुरक्षित।",
  },
  prefillNote: {
    en: "We filled this from your DigiLocker — tap to change",
    hi: "यह हमने आपके डिजिलॉकर से भरा है — बदलने के लिए टैप करें",
  },
  reuseChip: { en: "Reused from DigiLocker", hi: "डिजिलॉकर से पुन:उपयोग" },
  reusedToast: {
    en: "Reused from your DigiLocker · saved 2 min",
    hi: "डिजिलॉकर से पुन:उपयोग · 2 मिनट बचाए",
  },
  submit: { en: "Submit", hi: "जमा करें" },
  processing: { en: "Processing…", hi: "प्रक्रिया जारी…" },
  continueLabel: { en: "Continue", hi: "आगे बढ़ें" },
  backHome: { en: "Back to Home", hi: "होम पर जाएँ" },
  backToMap: { en: "Back to plan", hi: "योजना पर वापस" },
  handoffSkip: { en: "Tap anywhere to skip", hi: "छोड़ने के लिए कहीं भी टैप करें" },
  saveToDigiLocker: { en: "Save to DigiLocker", hi: "डिजिलॉकर में सेव करें" },
  savedToast: {
    en: "Saved · will be reusable in later steps",
    hi: "सेव हुआ · आगे के चरणों में दोबारा उपयोग होगा",
  },
  addedToDocs: { en: "Added to Documents", hi: "दस्तावेज़ों में जुड़ गया" },
  neverPhotograph: {
    en: "This certificate can now be used by every next step. You'll never photograph it again.",
    hi: "अब यह प्रमाणपत्र हर अगले चरण में काम आएगा। इसकी फोटो फिर कभी नहीं लेनी पड़ेगी।",
  },
  usingDoc: { en: "Using", hi: "उपयोग में" },
  issued: { en: "Issued", hi: "जारी" },
  change: { en: "Change", hi: "बदलें" },
  declaration: {
    en: "I declare the information above is true to the best of my knowledge.",
    hi: "मैं घोषणा करती हूँ कि ऊपर दी गई जानकारी मेरी जानकारी में सही है।",
  },
  declarationError: {
    en: "Please tick the declaration to continue.",
    hi: "आगे बढ़ने के लिए घोषणा पर टिक करें।",
  },
  eligibilityOk: { en: "Eligibility checked · all green", hi: "पात्रता जाँची · सभी हरी" },
  bankTile: { en: "Benefit lands in this account", hi: "राशि इसी खाते में आएगी" },
  approvedCard: {
    en: "Approved · ₹5,000 instalment initiated (mock)",
    hi: "स्वीकृत · ₹5,000 किस्त शुरू (मॉक)",
  },
  creditedCard: {
    en: "Approved · ₹4,68,250 credited (mock)",
    hi: "स्वीकृत · ₹4,68,250 जमा (मॉक)",
  },
  refId: { en: "Reference", hi: "संदर्भ संख्या" },
  nearestCentre: { en: "Nearest centre", hi: "नज़दीकी केंद्र" },
  schedule: { en: "Vaccine schedule", hi: "टीका कार्यक्रम" },
  capacityFull: { en: "Capacity full this week", hi: "इस सप्ताह क्षमता पूरी" },
  benefitsList: { en: "You'll get", hi: "आपको मिलेगा" },
  confirmEnrol: { en: "Confirm enrolment", hi: "नामांकन पक्का करें" },
  externalPendingNote: {
    en: "External pending · MP F&SC verification (typically 7 days)",
    hi: "बाहरी सत्यापन लंबित · मप्र खाद्य एवं आपूर्ति (आमतौर पर 7 दिन)",
  },
  remindLine: {
    en: "We'll remind you in 7 days.",
    hi: "हम 7 दिन में आपको याद दिलाएँगे।",
  },
  offlineEscape: {
    en: "Prefer offline? Carry these 2 documents to your block office:",
    hi: "ऑफलाइन पसंद है? ये 2 दस्तावेज़ लेकर ब्लॉक कार्यालय जाएँ:",
  },
  completeLedger: {
    en: "Family dossier updated across departments",
    hi: "परिवार का रिकॉर्ड विभागों में अपडेट हुआ",
  },
  downloadSummary: { en: "Download summary", hi: "सारांश डाउनलोड करें" },
  startOtherJourney: { en: "Start ‘Lost a job’", hi: "‘नौकरी गई’ शुरू करें" },
  startHeroAgain: { en: "Start ‘Had a baby’", hi: "‘बच्चा हुआ’ शुरू करें" },
  whatChanged: { en: "What changed where", hi: "क्या-क्या बदला, कहाँ" },
  docsTitle: { en: "Your DigiLocker", hi: "आपका डिजिलॉकर" },
  docsSub: {
    en: "Issued once. Reused everywhere.",
    hi: "एक बार जारी। हर जगह उपयोग।",
  },
  usedInApps: { en: "Used in {n} application(s)", hi: "{n} आवेदनों में उपयोग" },
  notUsedYet: { en: "Not used yet", hi: "अभी उपयोग नहीं हुआ" },
  revoke: { en: "Revoke sharing", hi: "साझा करना रोकें" },
  revokedToast: {
    en: "Sharing stopped for future applications. Past submissions are unaffected.",
    hi: "भविष्य के आवेदनों हेतु साझा करना रोक दिया। पुराने आवेदन बिना बदले हैं।",
  },
  docsEmpty: {
    en: "Complete a journey to collect documents.",
    hi: "दस्तावेज़ इकट्ठे करने के लिए कोई यात्रा पूरी करें।",
  },
  statusTitle: { en: "Application timeline", hi: "आवेदन टाइमलाइन" },
  filterAll: { en: "All", hi: "सभी" },
  filterPending: { en: "Pending", hi: "लंबित" },
  filterDone: { en: "Done", hi: "पूरे" },
  reminderChip: {
    en: "Reminder set · we'll nudge you in 7 days (mock)",
    hi: "रिमाइंडर सेट · 7 दिन में याद दिलाएँगे (मॉक)",
  },
  emptyTimeline: {
    en: "Nothing yet — finish a step and watch updates land here.",
    hi: "अभी कुछ नहीं — कोई चरण पूरा करें, अपडेट यहाँ दिखेंगे।",
  },
  helpTitle: { en: "Help centre", hi: "सहायता केंद्र" },
  helpSheet: { en: "Help at this step", hi: "इस चरण में सहायता" },
  explainHindi: { en: "Explain this page in Hindi", hi: "यह पन्ना हिंदी में समझाएँ" },
  voiceComing: {
    en: "Voice explanation coming soon",
    hi: "आवाज़ में समझाना जल्द आ रहा है",
  },
  helpline: {
    en: "Real UMANG helpline: 10505 (10am–6pm) · Life Event OS help: always-on (this demo)",
    hi: "असली UMANG हेल्पलाइन: 10505 (सुबह 10–शाम 6) · लाइफ इवेंट OS सहायता: हमेशा चालू (यह डेमो)",
  },
  a11yTitle: { en: "Accessibility", hi: "सुगम्यता" },
  textSize: { en: "Text size", hi: "टेक्स्ट आकार" },
  highContrast: { en: "High contrast", hi: "तेज़ कंट्रास्ट" },
  dyslexiaFont: { en: "Dyslexia-friendly font", hi: "डिस्लेक्सिया-मित्र फ़ॉन्ट" },
  reduceMotion: { en: "Reduce motion", hi: "मोशन कम करें" },
  ttsPlaceholder: { en: "Read aloud (coming soon)", hi: "पढ़कर सुनाएँ (जल्द)" },
  adminStub: {
    en: "Admin view intentionally out of scope — this demo is graded from the citizen side.",
    hi: "एडमिन व्यू जानबूझकर दायरे से बाहर — यह डेमो नागरिक पक्ष से देखा जाएगा।",
  },
  reset: { en: "Reset demo data", hi: "डेमो डेटा रीसेट करें" },
  resetToast: {
    en: "Demo data cleared. Fresh start ready.",
    hi: "डेमो डेटा साफ़। नई शुरुआत तैयार।",
  },
  welcomeEvent: {
    en: "Welcome, Priya — DigiLocker linked with 5 verified documents.",
    hi: "स्वागत है, प्रिया — डिजिलॉकर जुड़ा, 5 सत्यापित दस्तावेज़।",
  },
  hospitalMatch: {
    en: "Hospital birth record found ✓ District Hospital Satna · 12 Aug 2026",
    hi: "अस्पताल जन्म रिकॉर्ड मिला ✓ ज़िला अस्पताल सतना · 12 अगस्त 2026",
  },
  mockNote: {
    en: "(mock)",
    hi: "(मॉक)",
  },
} satisfies Record<string, Bi>;

export function tx(bi: Bi, lang: Lang): string {
  return bi[lang];
}

export function fmt(template: string, vars: Record<string, string | number>) {
  let out = template;
  for (const k of Object.keys(vars)) out = out.replace(`{${k}}`, String(vars[k]));
  return out;
}

export function useT() {
  const lang = useApp((s) => s.lang);
  return {
    lang,
    t: (key: TxKey) => tx(UI[key], lang),
    tfmt: (key: TxKey, vars: Record<string, string | number>) =>
      fmt(tx(UI[key], lang), vars),
    tx: (bi: Bi) => tx(bi, lang),
  };
}
