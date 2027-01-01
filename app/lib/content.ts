import type { PhotoAssetId } from "./photos";

export const NAV_LINKS = [
  { href: "#rooms", label: "कमरे" },
  { href: "#experiences", label: "अनुभव" },
  { href: "#gallery", label: "तस्वीरें" },
  { href: "#reach", label: "पहुँचना" },
] as const;

export const NAV_CTA = "पूछें";

export const HERO_COPY = {
  eyebrow: "SAINJ VALLEY · KULLU · HIMACHAL",
  line1: "सिर्फ़ ठहरने की जगह नहीं।",
  line2: "पहाड़ों में आपका अपना घर।",
  sub: "हिमाचल की वादियों में, अपने लोगों के साथ बिताइए कुछ सुकून भरे दिन।",
  ctaPrimary: "WhatsApp पर पूछें",
  ctaSecondary: "कमरे देखें",
} as const;

export const TRUST_STRIP = [
  { icon: "pin" as const, label: "सैंज घाटी, कुल्लू" },
  { icon: "bed" as const, label: "3 नमूना कमरे (SAMPLE)" },
  { icon: "meal" as const, label: "घर का भोजन (सत्यापन बाकी)" },
  { icon: "mountain" as const, label: "शांत पहाड़ी परिवेश" },
] as const;

export const ROOMS_COPY = {
  eyebrow: "ACCOMMODATION · ठहरना",
  title: "तीन कमरे, साफ़ और ईमानदार जानकारी",
  sub: "नीचे दिए गए कमरे, सुविधाएँ और दरें डेमो उदाहरण (SAMPLE) हैं — मालिक द्वारा पक्की दरें और असली फ़ोटो जोड़े जाने के बाद यही जानकारी दिखेगी।",
  sampleNote: "नमूना दरें (SAMPLE) — असली दरें और भोजन-शामिल होने की जानकारी मालिक तय करेंगे।",
  cta: "इस कमरे के लिए पूछें",
} as const;

export const ROOM_DECK_OVERRIDES: Record<
  "deodar" | "meadow" | "loft",
  {
    nameHi: string;
    nameEn: string;
    capacity: string;
    bed: string;
    bath: string;
    balcony: string;
    perks: string[];
    assetId: PhotoAssetId;
  }
> = {
  deodar: {
    nameHi: "देवदार कक्ष",
    nameEn: "DEODAR ROOM",
    capacity: "2 मेहमान",
    bed: "डबल बेड",
    bath: "अटैच्ड बाथरूम",
    balcony: "पहाड़-मुखी खिड़की",
    perks: ["पहाड़-मुखी खिड़की", "अटैच्ड बाथरूम", "गर्म पानी", "बैठने का कोना"],
    assetId: "R01",
  },
  meadow: {
    nameHi: "घास-मैदान कक्ष",
    nameEn: "MEADOW ROOM",
    capacity: "2–3 मेहमान",
    bed: "ट्विन बेड",
    bath: "अटैच्ड बाथरूम",
    balcony: "निजी बालकनी",
    perks: ["निजी बालकनी", "अटैच्ड बाथरूम", "गर्म पानी", "धूप-भरी बैठक"],
    assetId: "R05",
  },
  loft: {
    nameHi: "परिवार मचान",
    nameEn: "FAMILY LOFT",
    capacity: "4–5 मेहमान",
    bed: "लकड़ी का मचान",
    bath: "अटैच्ड बाथरूम",
    balcony: "साझा आँगन दृश्य",
    perks: ["परिवार के लिए खुला स्थान", "अटैच्ड बाथरूम", "गर्म पानी", "लकड़ी का ढाँचा"],
    assetId: "R06",
  },
};

export interface ExperienceItem {
  id: string;
  tag: string;
  title: string;
  body: string;
  captionHi: string;
  assetId: PhotoAssetId;
}

export const EXPERIENCES_HEAD = {
  eyebrow: "EXPERIENCE · ठहरने का एहसास",
  title: "कमरे से बाहर जो मिलता है, वही असली ठहरना है",
} as const;

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: "food",
    tag: "DINING · घर का स्वाद",
    title: "सादा, ताज़ा और घर जैसा भोजन",
    body: "होटल के लंबे मेन्यू कार्ड की जगह, मौसम और स्थानीय स्वाद के हिसाब से ताज़ा बना खाना — परिवार की रसोई से सीधे मेज़ पर।",
    captionHi: "घर की रसोई से स्थानीय भोजन (असली फ़ोटो यहाँ लगेगी)",
    assetId: "E01",
  },
  {
    id: "outdoors",
    tag: "SURROUNDINGS · सैंज व शंगड़",
    title: "सुबह की धुंध और जंगल की पगडंडी",
    body: "खिड़की खुलते ही देवदार और घाटी की हवा। पास के खुले मैदान, शांत रास्ते और बिना शोर के बिताए जाने वाले दिन।",
    captionHi: "आसपास का जंगल और रास्ता (असली फ़ोटो यहाँ लगेगी)",
    assetId: "E02",
  },
];

export const PULL_QUOTE = {
  prefix: "यहाँ आप मेहमान नहीं,",
  highlight: "घर के सदस्य",
  suffix: "हैं।",
} as const;

export const GALLERY_COPY = {
  eyebrow: "THE PROPERTY · घर की झलक",
  title: "इमारत, आँगन और आसपास का परिवेश",
  sub: "असली फ़ोटो मिलने पर यहाँ घर के बाहर, भीतर, भोजन और घाटी के वास्तविक दृश्य दिखेंगे।",
} as const;

export const REACH_COPY = {
  eyebrow: "LOCATION & DIRECTIONS · पहुँचना",
  title: "रास्ता आसान है — आख़िरी मोड़ हम बता देंगे",
  note: "नीचे दिया गया मार्ग और समय अनुमानित (approximate) है; पक्की लोकेशन व Google Maps पिन मालिक की पुष्टि के बाद जुड़ेगी।",
  stamp: "सांकेतिक · NOT TO SCALE",
  cta: "रास्ते की मदद के लिए WhatsApp करें",
  steps: [
    {
      step: "01",
      icon: "bus" as const,
      title: "निकटतम मुख्य बिंदु: Aut (औट) टनल",
      body: "दिल्ली या चंडीगढ़ से मनाली जाने वाली बस या अपनी कार से Aut टनल तक (लगभग 8–10 घंटे रात्रि सफ़र, अनुमानित)।",
    },
    {
      step: "02",
      icon: "car" as const,
      title: "Aut से सैंज घाटी प्रवेश",
      body: "Aut के बाद सैंज मोड़ से लोकल बस या टैक्सी द्वारा घाटी की ओर (लगभग 1 घंटा, अनुमानित — सड़क स्थिति मौसम अनुसार)।",
    },
    {
      step: "03",
      icon: "pin" as const,
      title: "सैंज से होमस्टे तक",
      body: "अंतिम मोड़ और पार्किंग की स्पष्ट जानकारी मालिक सीधे फ़ोन या WhatsApp पर साझा करते हैं।",
    },
  ],
} as const;

export const HOST_COPY = {
  eyebrow: "HOSPITALITY · आपका मेज़बान",
  title: "दिखावे से दूर, अपनापन भरा ठहराव",
  body: "हमने यहाँ नकली मेहमान समीक्षाएँ (fake reviews) नहीं लगाई हैं। जब तक सत्यापित मेहमानों की असली टिप्पणियाँ नहीं जुड़तीं, यह जगह आपके मेज़बान की वास्तविक कहानी, स्वागत के तरीके और घर की सादगी के लिए है।",
  points: [
    "सीधी बातचीत — कोई बीच का एजेंट या अनजान कॉल सेंटर नहीं",
    "आगमन से पहले रास्ता, मौसम और खाने की स्पष्ट जानकारी",
    "परिवार, अकेले यात्रियों और शांत समय चाहने वालों के लिए अनुकूल",
  ],
  assetId: "E03" as PhotoAssetId,
} as const;

export const FAQ_COPY = {
  eyebrow: "FAQ · सवाल-जवाब",
  title: "आने से पहले के ज़रूरी सवाल",
  sideText: "कुछ और पूछना है? सीधे WhatsApp पर पूछिए — उपलब्धता, कुल दर और रास्ता सब साफ़ बताया जाएगा।",
  sideCta: "सीधे पूछें",
} as const;

export const FAQ_ITEMS = [
  {
    id: "faq-reach",
    q: "यहाँ पहुँचना कितना आसान है? क्या गाड़ी घर तक आती है?",
    a: "Aut टनल से सैंज घाटी की ओर पहाड़ी सड़क है। सामान्य कार से पहुँचने और अंतिम पार्किंग की सही जानकारी मालिक बुकिंग से पहले फ़ोन पर स्पष्ट कर देते हैं।",
  },
  {
    id: "faq-food",
    q: "खाने की व्यवस्था कैसी रहती है?",
    a: "घर की रसोई में ताज़ा और सादा भोजन तैयार किया जाता है। नाश्ता या भोजन किराए में शामिल है या अलग से — यह कमरा चुनते समय साफ़ बता दिया जाता है।",
  },
  {
    id: "faq-kids",
    q: "क्या परिवार और बच्चों के लिए यह जगह ठीक है?",
    a: "हाँ, शांत माहौल और खुले स्थान के कारण परिवारों के लिए अनुकूल है। परिवार मचान जैसे बड़े कमरे परिवार की ज़रूरत के अनुसार देखे जा सकते हैं।",
  },
  {
    id: "faq-network",
    q: "मोबाइल नेटवर्क और इंटरनेट कैसा चलता है?",
    a: "ईमानदार जानकारी: पहाड़ी घाटी में नेटवर्क मध्यम (medium) रहता है। सामान्य कॉल और संदेश चल जाते हैं, पर भारी वीडियो मीटिंग के लिए पूरी तरह निर्भर न रहें।",
  },
  {
    id: "faq-booking",
    q: "बुकिंग कैसे पक्की होती है?",
    a: "कोई जटिल ऑनलाइन फॉर्म नहीं। WhatsApp पर तारीख़ और कमरा पूछें — उपलब्धता की पुष्टि होने पर मालिक द्वारा बताए गए नियम के अनुसार बुकिंग पक्की की जाती है।",
  },
] as const;

export const FOOTER_COPY = {
  craftedBy: "CRAFTED BY GIRIVAH · हिमाचल के स्वतंत्र होमस्टे के लिए",
  stickyFrom: "FROM ₹1,800/रात (SAMPLE)",
  stickyCta: "WhatsApp पर पूछें",
  studioLink: "Owner Front Desk (Demo) →",
} as const;

export const ENQUIRY_COPY = {
  title: "ठहरने की पूछताछ",
  sub: "यह डेमो है — आपका संदेश इसी ब्राउज़र के Owner Front Desk में दिखेगा।",
  previewLabel: "WhatsApp पर यही message जाएगा",
  submitBtn: "पूछताछ भेजें",
  successTitle: "पूछताछ दर्ज हो गई ✓",
  honestLine: "असली वेबसाइट पर यही संदेश सीधे मालिक के WhatsApp और उनके डैशबोर्ड पर जाएगा।",
  studioBtn: "Owner Front Desk में देखें →",
  copyBtn: "संदेश कॉपी करें",
} as const;

/* Preserved for frozen /studio tabs until Gate 03–05 */
export const HISAB_COPY = {
  eyebrow: "HISAB · दलाल का हिसाब",
  title: "कमीशन बचाओ, सीधा कमरा भरो",
  breakevenTitle: "शुरुआती लागत की भरपाई",
  breakevenSub: "सीधी बुकिंग से इतनी रातों में सिस्टम की कीमत निकल आती है",
  chartTitle: "12 महीने की संचयी तस्वीर",
  chartMaintLabel: "देखरेख घटाकर",
  disclaimer: "यह समझाने का उदाहरण है, बुकिंग की गारंटी नहीं।",
  zeroHint: "दर लागत से कम या बराबर है",
  zeroBookingsHint: "महीने की बुकिंग शून्य है",
  milestonesTitle: "भुगतान के 3 चरण (50% / 30% / 20%)",
  milestoneLabels: [
    "शुरुआत पर (50%)",
    "साइट व Google तैयार होने पर (30%)",
    "लाइव और ट्रेनिंग के बाद (20%)",
  ],
} as const;

export const GOOGLE_CHECKLIST_ITEMS = [
  { id: "gbp-1", label: "Bird Heritage Homestay नाम से नया Google Business Profile बनाना" },
  { id: "gbp-2", label: "मालिक के फ़ोन नंबर पर OTP / वीडियो से सत्यापन" },
  { id: "gbp-3", label: "सटीक पिन (Sainj Valley · Shangarh रोड) मैप पर लगाना" },
  { id: "gbp-4", label: "सही श्रेणी चुनना: Homestay / Bed & Breakfast" },
  { id: "gbp-5", label: "असली और साफ़ फ़ोटो अपलोड करना (कमरे, खाना, बाहर का दृश्य)" },
  { id: "gbp-6", label: "चेक-इन / चेक-आउट समय और संपर्क नंबर जोड़ना" },
  { id: "gbp-7", label: "सीधी वेबसाइट लिंक जोड़ना ताकि कमीशन न कटे" },
  { id: "gbp-8", label: "पहले 5 मेहमानों से ईमानदार Google रिव्यू लेने का आसान लिंक" },
  { id: "gbp-9", label: "हर रिव्यू का विनम्र जवाब देने का तरीका सिखाना" },
  { id: "gbp-10", label: "पूरे खाते का पूर्ण स्वामित्व मालिक के Google खाते में सौंपना" },
] as const;

export const GOOGLE_HONESTY = {
  title: "Google रैंक की सच्चाई (कोई झूठा वादा नहीं)",
  body: "कोई भी व्यक्ति Google पर #1 रैंक की गारंटी नहीं दे सकता। Google तीन बातों पर दिखाता है: प्रासंगिकता (सही जानकारी), दूरी (खोजने वाले से नज़दीकी), और साख (असली फ़ोटो व रिव्यू)।",
  sampleReviews: [
    {
      author: "संदीप ठाकुर",
      rating: "5.0 ★",
      tag: "SAMPLE",
      text: "सैंज घाटी में बिल्कुल घर जैसा अनुभव।",
    },
  ],
} as const;

export interface PlaybookStep {
  id: string;
  stepNum: string;
  title: string;
  goal: string;
  talkLine: string;
}

export const PLAYBOOK_STEPS_SEED: PlaybookStep[] = [
  {
    id: "pb-1",
    stepNum: "01",
    title: "चाय और दलाल की बात (बिना PDF)",
    goal: "सहानुभूति बनाना — वेबसाइट नहीं, अपनी दुकान और कमीशन की बात।",
    talkLine: "“यह सिस्टम आपकी अपनी दुकान है — खाते, domain, डेटा सब आपके नाम।”",
  },
];

export const PLAYBOOK_OBJECTIONS = [
  {
    id: "obj-price",
    q: "“₹20,000 अभी ज़्यादा लग रहे हैं / इतना बजट नहीं है।”",
    a: "“₹2,200 की दर से कुछ ही सीधी बुकिंग में यह खर्च निकल आता है और सालाना कमीशन बचता है।”",
  },
] as const;

export const COLLECT_LIST_ITEMS = [
  { id: "col-1", label: "असली फ़ोटो (बाहर का घर, कमरे, बाथरूम, खाना, घाटी)" },
  { id: "col-2", label: "हर कमरे की पक्की दरें व नियम" },
] as const;

export const DIRECTION_DATA = {
  conceptTitle: "The Digital Pahadi Home",
  conceptSub: "“आपके घर की अपनी, छपी हुई किताब — इंटरनेट पर।”",
  palette: [
    { name: "Paper", token: "paper", hex: "#F6F1E6", role: "मुख्य पृष्ठभूमि" },
    { name: "Pine 950", token: "pine-950", hex: "#10231A", role: "गहरा आधार" },
    { name: "Terra 600", token: "terra-600", hex: "#B34E22", role: "आकर्षण रंग" },
    { name: "Gold 400", token: "gold-400", hex: "#E7BC63", role: "गहरे रंग पर चमक" },
  ],
  principles: ["असली फ़ोटोग्राफ़ी प्राथमिकता", "स्पष्ट स्वामित्व"],
  antiRefs: ["नकली समीक्षाएँ", "क्लिपआर्ट कमरे"],
} as const;
