import { Journey } from "./types";

export const JOURNEYS: Journey[] = [
  {
    id: "new-parent",
    icon: "👶",
    cardTitle: { en: "Had a baby", hi: "बच्चा हुआ" },
    planTitle: { en: "Your New Parent Plan", hi: "आपकी नए अभिभावक योजना" },
    subtitle: {
      en: "5 services · 5 departments · one guided path",
      hi: "5 सेवाएँ · 5 विभाग · एक सुझाया रास्ता",
    },
    totalMin: 22,
    steps: [
      {
        order: 1,
        serviceId: "birth-registration",
        consentDocIds: ["d_aadhaar", "d_address", "d_bank"],
        producesDocId: "d_birth_cert",
      },
      {
        order: 2,
        serviceId: "pmmvy-benefit",
        consentDocIds: [],
        producesDocId: "d_pmmvy_slip",
        handoff: {
          en: "Handing you to Women & Child Development (Central). Your details travel with you — nothing gets retyped.",
          hi: "अब आपको महिला एवं बाल विकास मंत्रालय (केंद्र) के पास भेज रहे हैं। आपकी जानकारी आपके साथ चलती है — कुछ भी दोबारा नहीं भरना पड़ेगा।",
        },
      },
      {
        order: 3,
        serviceId: "immunization-enrolment",
        consentDocIds: [],
        producesDocId: "d_health_card",
        handoff: {
          en: "Handing you to Health & Family Welfare (Central). Baby's details from Step 1 come along automatically.",
          hi: "अब आपको स्वास्थ्य एवं परिवार कल्याण मंत्रालय (केंद्र) के पास भेज रहे हैं। चरण 1 की शिशु-जानकारी अपने आप साथ आती है।",
        },
      },
      {
        order: 4,
        serviceId: "anganwadi-poshan",
        consentDocIds: [],
        producesDocId: "d_anganwadi_slip",
        handoff: {
          en: "Handing you to MP Women & Child Development (State). Same child record, no retyping.",
          hi: "अब आपको मप्र महिला एवं बाल विकास विभाग (राज्य) के पास भेज रहे हैं। वही शिशु रिकॉर्ड, कुछ दोबारा नहीं।",
        },
        recoveries: [
          {
            id: "try_nearby",
            label: { en: "Try 2 nearby centres", hi: "2 नज़दीकी केंद्र आज़माएँ" },
            resolves: true,
          },
          {
            id: "notify_slots",
            label: { en: "Notify me when slots open", hi: "स्लॉट खुलने पर सूचित करें" },
            resolves: true,
          },
        ],
      },
      {
        order: 5,
        serviceId: "ration-add-member",
        consentDocIds: [],
        producesDocId: "d_ration_ack",
        handoff: {
          en: "Handing you to MP Food & Civil Supplies (State). The birth certificate from Step 1 is already attached.",
          hi: "अब आपको मप्र खाद्य एवं आपूर्ति विभाग (राज्य) के पास भेज रहे हैं। चरण 1 का जन्म प्रमाणपत्र पहले से जुड़ा है।",
        },
      },
    ],
  },
  {
    id: "job-loss",
    icon: "💼",
    cardTitle: { en: "Lost a job", hi: "नौकरी गई" },
    planTitle: { en: "Your Job Loss Plan", hi: "आपकी नौकरी-संकट योजना" },
    subtitle: {
      en: "3 services · settle PF, reskill, update ration",
      hi: "3 सेवाएँ · भविष्य निधि निपटान, कौशल, राशन अपडेट",
    },
    totalMin: 12,
    steps: [
      {
        order: 1,
        serviceId: "epfo-final-withdrawal",
        consentDocIds: ["d_aadhaar", "d_bank"],
        producesDocId: "d_pf_settlement",
      },
      {
        order: 2,
        serviceId: "eshram-skills",
        consentDocIds: [],
        producesDocId: "d_skills_card",
        handoff: {
          en: "Handing you to e-Shram, Ministry of Labour (Central). Your UAN travels with you — nothing gets retyped.",
          hi: "अब आपको e-श्रम, श्रम मंत्रालय (केंद्र) के पास भेज रहे हैं। आपकी यूएएन जानकारी साथ चलती है — कुछ दोबारा नहीं भरना।",
        },
      },
      {
        order: 3,
        serviceId: "ration-income-update",
        consentDocIds: [],
        handoff: {
          en: "Handing you to MP Food & Civil Supplies (State). Aadhaar reuse keeps this short.",
          hi: "अब आपको मप्र खाद्य एवं आपूर्ति विभाग (राज्य) के पास भेज रहे हैं। आधार का पुन:उपयोग इसे छोटा रखता है।",
        },
      },
    ],
  },
  {
    id: "moving-cities",
    icon: "🏠",
    cardTitle: { en: "Moving cities", hi: "शहर बदलना" },
    planTitle: { en: "Your Moving Cities Plan", hi: "आपकी शहर-बदली योजना" },
    subtitle: {
      en: "3 services · address, ration, civic registry",
      hi: "3 सेवाएँ · पता, राशन, नागरिक पंजी",
    },
    totalMin: 14,
    pendingNote: {
      en: "MP govt part pending on step 3",
      hi: "चरण 3 में मप्र सरकार वाला भाग लंबित",
    },
    steps: [
      {
        order: 1,
        serviceId: "aadhaar-address-update",
        consentDocIds: ["d_aadhaar", "d_address"],
        producesDocId: "d_aadhaar_req_ack",
      },
      {
        order: 2,
        serviceId: "ration-transfer",
        consentDocIds: [],
        producesDocId: "d_ration_transfer_ack",
        handoff: {
          en: "Handing you to MP Food & Civil Supplies (State). Your new address travels with you — nothing gets retyped.",
          hi: "अब आपको मप्र खाद्य एवं आपूर्ति विभाग (राज्य) के पास भेज रहे हैं। आपका नया पता आपके साथ चलता है — कुछ दोबारा नहीं भरना।",
        },
      },
      {
        order: 3,
        serviceId: "new-connection-registry",
        consentDocIds: [],
        producesDocId: "d_connection_ack",
        handoff: {
          en: "Handing you to MP Urban Administration (State). Same family record, one tap to register civic services.",
          hi: "अब आपको मप्र शहरी प्रशासन (राज्य) के पास भेज रहे हैं। वही परिवार रिकॉर्ड, एक टैप में नागरिक सेवाएँ।",
        },
      },
    ],
  },
  {
    id: "retiring",
    icon: "🧓",
    cardTitle: { en: "Retiring", hi: "सेवानिवृत्ति" },
    planTitle: { en: "Your Retirement Plan", hi: "आपकी सेवानिवृत्ति योजना" },
    subtitle: {
      en: "3 services · pension, senior card, health cover",
      hi: "3 सेवाएँ · पेंशन, वरिष्ठ कार्ड, स्वास्थ्य कवच",
    },
    totalMin: 12,
    pendingNote: {
      en: "Health cover verification pending on step 3",
      hi: "चरण 3 में स्वास्थ्य कवच सत्यापन लंबित",
    },
    steps: [
      {
        order: 1,
        serviceId: "epfo-pension-10d",
        consentDocIds: ["d_aadhaar", "d_bank"],
        producesDocId: "d_pension_sub",
      },
      {
        order: 2,
        serviceId: "senior-citizen-enrolment",
        consentDocIds: [],
        producesDocId: "d_senior_card",
        handoff: {
          en: "Handing you to MP Social Justice (State). Your service record travels with you — nothing gets retyped.",
          hi: "अब आपको मप्र सामाजिक न्याय विभाग (राज्य) के पास भेज रहे हैं। आपका सेवा रिकॉर्ड साथ चलता है — कुछ दोबारा नहीं।",
        },
      },
      {
        order: 3,
        serviceId: "swasthya-enrolment",
        consentDocIds: [],
        producesDocId: "d_swasthya_card",
        handoff: {
          en: "Handing you to Health & Family Welfare (Central). Age and ID come along automatically.",
          hi: "अब आपको स्वास्थ्य एवं परिवार कल्याण मंत्रालय (केंद्र) के पास भेज रहे हैं। आयु व पहचान अपने आप साथ आती है।",
        },
      },
    ],
  },
  {
    id: "death-in-family",
    icon: "🕊️",
    cardTitle: { en: "Death in family", hi: "परिवार में मृत्यु" },
    planTitle: { en: "Your Family Support Plan", hi: "आपकी पारिवारिक सहायता योजना" },
    subtitle: {
      en: "3 services · certificate, records, pension",
      hi: "3 सेवाएँ · प्रमाणपत्र, रिकॉर्ड, पेंशन",
    },
    totalMin: 13,
    pendingNote: {
      en: "EPFO verification pending on step 3",
      hi: "चरण 3 में ईपीएफओ सत्यापन लंबित",
    },
    steps: [
      {
        order: 1,
        serviceId: "death-registration",
        consentDocIds: ["d_aadhaar", "d_address"],
        producesDocId: "d_death_cert",
      },
      {
        order: 2,
        serviceId: "ration-remove-member",
        consentDocIds: [],
        producesDocId: "d_removal_ack",
        handoff: {
          en: "Handing you to MP Food & Civil Supplies (State). The certificate from Step 1 is already attached.",
          hi: "अब आपको मप्र खाद्य एवं आपूर्ति विभाग (राज्य) के पास भेज रहे हैं। चरण 1 का प्रमाणपत्र पहले से जुड़ा है।",
        },
      },
      {
        order: 3,
        serviceId: "family-pension-claim",
        consentDocIds: [],
        producesDocId: "d_family_pension_ack",
        handoff: {
          en: "Handing you to EPFO (Central). Certificate and family record travel with you.",
          hi: "अब आपको ईपीएफओ (केंद्र) के पास भेज रहे हैं। प्रमाणपत्र और परिवार रिकॉर्ड आपके साथ चलते हैं।",
        },
      },
    ],
  },
  {
    id: "farmer-support",
    icon: "🌾",
    cardTitle: { en: "Farmer support", hi: "किसान सहायता" },
    planTitle: { en: "Your Farmer Support Plan", hi: "आपकी किसान सहायता योजना" },
    subtitle: {
      en: "2 services · solar pump, crop insurance",
      hi: "2 सेवाएँ · सोलर पंप, फ़सल बीमा",
    },
    totalMin: 10,
    pendingNote: {
      en: "Insurance enrolment verification pending on step 2",
      hi: "चरण 2 में बीमा नामांकन सत्यापन लंबित",
    },
    steps: [
      {
        order: 1,
        serviceId: "solar-pump-subsidy",
        consentDocIds: ["d_aadhaar", "d_bank"],
        producesDocId: "d_solar_sanction",
      },
      {
        order: 2,
        serviceId: "crop-insurance-enrol",
        consentDocIds: [],
        producesDocId: "d_crop_policy",
        handoff: {
          en: "Handing you to Agriculture & Farmers Welfare (Central). Your land and bank details travel with you.",
          hi: "अब आपको कृषि एवं किसान कल्याण मंत्रालय (केंद्र) के पास भेज रहे हैं। आपकी ज़मीन और बैंक जानकारी साथ चलती है।",
        },
      },
    ],
  },
  {
    id: "small-business",
    icon: "🏪",
    cardTitle: { en: "Small business", hi: "छोटा कारोबार" },
    planTitle: { en: "Your Small Business Plan", hi: "आपकी छोटे-कारोबार योजना" },
    subtitle: {
      en: "2 services · SVANidhi loan, Udyam registration",
      hi: "2 सेवाएँ · स्वनिधि ऋण, उद्यम पंजीकरण",
    },
    totalMin: 8,
    pendingNote: {
      en: "Udyam verification pending on step 2",
      hi: "चरण 2 में उद्यम सत्यापन लंबित",
    },
    steps: [
      {
        order: 1,
        serviceId: "svanidhi-loan",
        consentDocIds: ["d_aadhaar", "d_address"],
        producesDocId: "d_svanidhi_ack",
      },
      {
        order: 2,
        serviceId: "udyam-registration",
        consentDocIds: [],
        producesDocId: "d_udyam_cert",
        handoff: {
          en: "Handing you to MSME (Central). Your vendor record travels with you — nothing gets retyped.",
          hi: "अब आपको एमएसएमई मंत्रालय (केंद्र) के पास भेज रहे हैं। आपका वेंडर रिकॉर्ड साथ चलता है — कुछ दोबारा नहीं।",
        },
      },
    ],
  },
];

export const JOURNEY_BY_ID: Record<string, Journey> = Object.fromEntries(
  JOURNEYS.map((j) => [j.id, j])
);

export const TRENDING = [
  {
    icon: "🧾",
    name: { en: "EPFO", hi: "ईपीएफओ" } as const,
    sub: { en: "Passbook · claims", hi: "पासबुक · दावे" } as const,
  },
  {
    icon: "🌾",
    name: { en: "Mera Ration", hi: "मेरा राशन" } as const,
    sub: { en: "Entitlement · KYC", hi: "हकदारी · केवाईसी" } as const,
  },
  {
    icon: "🚆",
    name: { en: "Indian Railways", hi: "भारतीय रेल" } as const,
    sub: { en: "Tickets · refunds", hi: "टिकट · रिफंड" } as const,
  },
];
