export type PhotoAssetId =
  | "H01"
  | "H02"
  | "R01"
  | "R02"
  | "R03"
  | "R04"
  | "R05"
  | "R06"
  | "E01"
  | "E02"
  | "E03"
  | "L01";

export interface PhotoAssetSpec {
  id: PhotoAssetId;
  src: string;
  section: string;
  shotBriefHi: string;
  shotBriefEn: string;
  alt: string;
  focalPoint: string;
  aspectClass: string;
  priority?: boolean;
}

export const PHOTO_ASSETS: Record<PhotoAssetId, PhotoAssetSpec> = {
  H01: {
    id: "H01",
    src: "/photos/hero.jpg",
    section: "Homepage Hero",
    shotBriefHi: "बाहर से पूरा घर और सैंज घाटी का नज़ारा (सुबह या सुनहरी शाम की रोशनी)",
    shotBriefEn: "Property exterior & valley wide shot, natural light",
    alt: "Bird Heritage Homestay exterior set against the Sainj Valley hills in soft natural light",
    focalPoint: "65% 45%",
    aspectClass: "aspect-[4/5] sm:aspect-[16/9]",
    priority: true,
  },
  H02: {
    id: "H02",
    src: "/photos/property-landscape.jpg",
    section: "Editorial Gallery (Lead)",
    shotBriefHi: "पहाड़ी ढलान और देवदारों के बीच बसा घर (वाइड शॉट)",
    shotBriefEn: "Homestay nestled in the surrounding Himalayan landscape",
    alt: "Bird Heritage Homestay framed by deodar trees and valley slopes",
    focalPoint: "50% 50%",
    aspectClass: "aspect-[3/2]",
  },
  R01: {
    id: "R01",
    src: "/photos/room-deodar.jpg",
    section: "Featured Room",
    shotBriefHi: "देवदार कक्ष — बिस्तर और खिड़की से बाहर की रोशनी",
    shotBriefEn: "Featured room wide shot in natural window light",
    alt: "Deodar Room interior with timber details and natural window light",
    focalPoint: "50% 55%",
    aspectClass: "aspect-[4/3]",
  },
  R02: {
    id: "R02",
    src: "/photos/room-deodar-detail.jpg",
    section: "Featured Room Detail",
    shotBriefHi: "कमरे की लकड़ी, रज़ाई और बैठने का कोना",
    shotBriefEn: "Room interior detail — wood joinery, bedding, warm corner",
    alt: "Close-up detail of wooden furnishings and bedding inside Deodar Room",
    focalPoint: "50% 50%",
    aspectClass: "aspect-[3/2]",
  },
  R03: {
    id: "R03",
    src: "/photos/room-deodar-bath.jpg",
    section: "Featured Room Bath",
    shotBriefHi: "साफ़ और रोशनीदार अटैच्ड बाथरूम",
    shotBriefEn: "Clean, well-lit attached bathroom for guest transparency",
    alt: "Clean attached bathroom with modern fittings and natural light",
    focalPoint: "50% 50%",
    aspectClass: "aspect-[3/2]",
  },
  R04: {
    id: "R04",
    src: "/photos/room-deodar-view.jpg",
    section: "Featured Room View",
    shotBriefHi: "कमरे की खिड़की या बालकनी से सीधा पहाड़ी दृश्य",
    shotBriefEn: "Direct mountain view from the room window",
    alt: "View of pine ridges and valley mist seen from the bedroom window",
    focalPoint: "50% 45%",
    aspectClass: "aspect-[3/2]",
  },
  R05: {
    id: "R05",
    src: "/photos/room-meadow.jpg",
    section: "Remaining Rooms (2)",
    shotBriefHi: "घास-मैदान कक्ष — बालकनी और बिस्तर",
    shotBriefEn: "Meadow Room wide shot showing beds and balcony access",
    alt: "Meadow Room with twin bedding and balcony opening toward the valley",
    focalPoint: "50% 55%",
    aspectClass: "aspect-[16/10] md:aspect-[4/3]",
  },
  R06: {
    id: "R06",
    src: "/photos/room-loft.jpg",
    section: "Remaining Rooms (3)",
    shotBriefHi: "परिवार मचान — खुला लकड़ी का कमरा",
    shotBriefEn: "Family Loft wide shot showing timber structure and space",
    alt: "Family Loft wooden accommodation suitable for families or small groups",
    focalPoint: "50% 55%",
    aspectClass: "aspect-[16/10] md:aspect-[4/3]",
  },
  E01: {
    id: "E01",
    src: "/photos/food.jpg",
    section: "Experience — Dining",
    shotBriefHi: "रसोई का असली पहाड़ी भोजन (थाली / सिद्दू / चाय)",
    shotBriefEn: "Authentic home-cooked Himachali meal on dining table",
    alt: "Home-cooked Himachali meal served at the homestay dining table",
    focalPoint: "50% 50%",
    aspectClass: "aspect-[16/10]",
  },
  E02: {
    id: "E02",
    src: "/photos/valley.jpg",
    section: "Experience — Outdoors",
    shotBriefHi: "सुबह की धुंध, शंगड़ मैदान या पगडंडी की सैर",
    shotBriefEn: "Outdoor trail, meadow, or morning valley mist experience",
    alt: "Quiet forest trail and open mountain meadows near Shangarh",
    focalPoint: "50% 50%",
    aspectClass: "aspect-[16/10]",
  },
  E03: {
    id: "E03",
    src: "/photos/host-family.jpg",
    section: "Host & Hospitality",
    shotBriefHi: "मेज़बान परिवार की स्वाभाविक तस्वीर (आँगन या बैठक में)",
    shotBriefEn: "Natural portrait of the homestay hosts welcoming guests",
    alt: "Homestay host family at Bird Heritage Homestay",
    focalPoint: "50% 35%",
    aspectClass: "aspect-[4/3]",
  },
  L01: {
    id: "L01",
    src: "/photos/approach-road.jpg",
    section: "Location & Gallery",
    shotBriefHi: "सैंज घाटी का रास्ता और घर के आसपास का शांत परिवेश",
    shotBriefEn: "Surrounding Sainj Valley landscape and approach road",
    alt: "Scenic mountain road leading through Sainj Valley toward the homestay",
    focalPoint: "50% 50%",
    aspectClass: "aspect-[16/10]",
  },
};
