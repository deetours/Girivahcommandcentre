export type PlateId =
  | "dawn-ridge"
  | "kath-kuni-house"
  | "room-window"
  | "terrace-dusk"
  | "forest-path"
  | "thali";

export interface RoomConfig {
  id: "deodar" | "meadow" | "loft";
  nameHi: string;
  nameEn: string;
  rate: number;
  capacity: string;
  bed: string;
  perks: string[];
  plateId: PlateId;
  photoSlot: string;
  captionHi: string;
  plateCode: string;
}

export interface PackageConfig {
  id: "15k" | "20k";
  label: string;
  price: number;
  milestones: [number, number, number];
}

export const SITE = {
  name: "Bird Heritage Homestay",
  nameHi: "बर्ड हेरिटेज होमस्टे",
  locationLabel: "SAINJ VALLEY · KULLU · HIMACHAL",
  studioName: "Girivah Studio",
  /** Empty in demo mode: suppresses live wa.me on seed rows and keeps demo register-only */
  whatsapp: "",
  /** Flip to true after dropping the 6 JPGs into public/photos/ */
  photosEnabled: false,
  demoRibbon: "DEMO PREVIEW · यह झलक है, लाइव साइट नहीं",
  ownershipLine: "खाते, domain, डेटा — सब मालिक के नाम",
  sampleTag: "नमूना / SAMPLE",
} as const;

export const ROOMS: RoomConfig[] = [
  {
    id: "deodar",
    nameHi: "देवदार कक्ष",
    nameEn: "Deodar Room",
    rate: 1800,
    capacity: "2 मेहमान",
    bed: "लकड़ी का डबल बेड",
    perks: [
      "देवदार की ओर खिड़की",
      "गर्म पानी (गीज़र)",
      "घर का नाश्ता शामिल",
      "पूरी लकड़ी की छत",
    ],
    plateId: "room-window",
    photoSlot: "/photos/room-deodar.jpg",
    captionHi: "देवदार कक्ष · खिड़की से घाटी",
    plateCode: "03",
  },
  {
    id: "meadow",
    nameHi: "घास-मैदान कक्ष",
    nameEn: "Meadow Balcony Room",
    rate: 2200,
    capacity: "2–3 मेहमान",
    bed: "क्वीन बेड + अतिरिक्त गद्दा",
    perks: [
      "निजी बालकनी और धूप",
      "सुबह की चाय बैठक",
      "घर का नाश्ता शामिल",
      "शांत पिछला कोना",
    ],
    plateId: "terrace-dusk",
    photoSlot: "/photos/room-meadow.jpg",
    captionHi: "घास-मैदान कक्ष · शाम की बालकनी",
    plateCode: "04",
  },
  {
    id: "loft",
    nameHi: "परिवार मचान",
    nameEn: "Family Kath-Kuni Loft",
    rate: 2800,
    capacity: "4–5 मेहमान",
    bed: "2 डबल बेड (काष्ठ-कुणी ढाँचा)",
    perks: [
      "परिवार या समूह के लिए खुला स्थान",
      "दोनों तरफ़ पहाड़ का दृश्य",
      "घर का नाश्ता शामिल",
      "लकड़ी और पत्थर की पारंपरिक दीवारें",
    ],
    plateId: "kath-kuni-house",
    photoSlot: "/photos/room-loft.jpg",
    captionHi: "परिवार मचान · काष्ठ-कुणी घर",
    plateCode: "02",
  },
];

export const PACKAGES: PackageConfig[] = [
  {
    id: "15k",
    label: "₹15,000 · बेसिक साइट",
    price: 15000,
    milestones: [7500, 4500, 3000],
  },
  {
    id: "20k",
    label: "₹20,000 · पूरा सिस्टम (सिफ़ारिश)",
    price: 20000,
    milestones: [10000, 6000, 4000],
  },
];

export const PHOTO_SLOTS = [
  { slot: "hero.jpg", label: "मुख्य दृश्य (घर + घाटी)", plate: "PLATE · 01" },
  { slot: "room-loft.jpg", label: "परिवार मचान / काष्ठ-कुणी", plate: "PLATE · 02" },
  { slot: "room-deodar.jpg", label: "देवदार कक्ष (खिड़की)", plate: "PLATE · 03" },
  { slot: "room-meadow.jpg", label: "घास-मैदान कक्ष (बालकनी)", plate: "PLATE · 04" },
  { slot: "valley.jpg", label: "सैंज जंगल और रास्ता", plate: "PLATE · 05" },
  { slot: "food.jpg", label: "घर का खाना / सिड्डू", plate: "PLATE · 06" },
] as const;
