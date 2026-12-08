import heroImage from "@/assets/meridian-hero.jpg";
import collectionImage from "@/assets/collection-showroom.jpg";
import movementImage from "@/assets/movement-macro.jpg";
import journalImage from "@/assets/watchmaker-journal.jpg";
import dialDetailImage from "@/assets/dial-detail.jpg";
import calibreDetailImage from "@/assets/calibre-detail.jpg";
import { models } from "./catalog-data";

export type Locale = "en" | "fa";
export type Localized = { en: string; fa: string };

export type Gender = "men" | "women" | "set";
export type Shape = "round" | "square" | "rectangular" | "cushion" | "tonneau" | "polygon";
export type Strap = "steel" | "leather" | "silicone" | "fabric";

/** One colour of a model. `code` is the colour code printed under the photo (last 3 digits of the Holoo barcode); sets have two, e.g. "446/455". */
export type WatchVariant = {
  code: string;
  barcodes: string[];
  image: string;
  finish: Localized;
  dial: Localized;
  band?: Localized;
};

export type WatchModel = {
  slug: string;
  ref: string;
  gender: Gender;
  shape: Shape;
  strap: Strap;
  defaultCode: string;
  variants: WatchVariant[];
  /** Price in toman. Leave out to show "price on request". */
  price?: number;
};

export { models };

export const genderLabels: Record<Gender, Localized> = {
  men: { en: "Men's", fa: "مردانه" },
  women: { en: "Women's", fa: "زنانه" },
  set: { en: "Couple set", fa: "ست دونفره" },
};

export const shapeLabels: Record<Shape, Localized> = {
  round: { en: "Round", fa: "گرد" },
  square: { en: "Square", fa: "مربعی" },
  rectangular: { en: "Rectangular", fa: "مستطیلی" },
  cushion: { en: "Cushion", fa: "کوشن" },
  tonneau: { en: "Tonneau", fa: "بشکه‌ای" },
  polygon: { en: "Geometric", fa: "چندضلعی" },
};

export const strapLabels: Record<Strap, Localized> = {
  steel: { en: "Steel bracelet", fa: "بند استیل" },
  leather: { en: "Leather strap", fa: "بند چرمی" },
  silicone: { en: "Silicone strap", fa: "بند سیلیکونی" },
  fabric: { en: "Fabric strap", fa: "بند پارچه‌ای" },
};

export const getModel = (slug: string) => models.find((m) => m.slug === slug.toLowerCase());

export function getVariant(model: WatchModel, code?: string | null) {
  return (
    model.variants.find((v) => v.code === code) ??
    model.variants.find((v) => v.code === model.defaultCode) ??
    model.variants[0]!
  );
}

export const modelsByGender = (gender: Gender) => models.filter((m) => m.gender === gender);

/** Cut-out photos (transparent background) used by the home-page slider, category tiles and banners. */
export const cutouts = {
  men: "/watches/cut/1436g-510.webp",
  men2: "/watches/cut/1434g-568.webp",
  men3: "/watches/cut/1438g-531.webp",
  menTile: "/watches/cut/1447g-474.webp",
  women: "/watches/cut/1470l-301.webp",
  women2: "/watches/cut/1452l-146.webp",
  women3: "/watches/cut/1461l-212.webp",
  womenTile: "/watches/cut/1474l-586.webp",
  set: "/watches/cut/1432gl-448-457.webp",
  set2: "/watches/cut/1432gl-452-461.webp",
  setBanner: "/watches/cut/1432gl-446-455.webp",
};

/** Formats digits for the active language (Persian digits in Persian). */
export const formatNumber = (value: number, locale: Locale) =>
  new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US").format(value);

export const assets = {
  heroImage,
  collectionImage,
  movementImage,
  journalImage,
  dialDetailImage,
  calibreDetailImage,
};

export type Retailer = {
  name: string;
  city: Localized;
  address: Localized;
  phone: string;
  mapQuery: string;
};

// Placeholder retailers — replace with the real authorised network.
export const retailers: Retailer[] = [
  {
    name: "Daniel Caesar Boutique",
    city: { en: "Tehran", fa: "تهران" },
    address: { en: "Elahieh, Fereshteh St.", fa: "الهیه، خیابان فرشته" },
    phone: "+98 21 0000 0001",
    mapQuery: "Fereshteh St Tehran",
  },
  {
    name: "Kourosh Mall Atelier",
    city: { en: "Tehran", fa: "تهران" },
    address: { en: "Kourosh Mall, Level 2", fa: "مجتمع کوروش، طبقه دوم" },
    phone: "+98 21 0000 0002",
    mapQuery: "Kourosh Mall Tehran",
  },
  {
    name: "Isfahan Time House",
    city: { en: "Isfahan", fa: "اصفهان" },
    address: { en: "Chaharbagh Abbasi", fa: "چهارباغ عباسی" },
    phone: "+98 31 0000 0003",
    mapQuery: "Chaharbagh Isfahan",
  },
  {
    name: "Shiraz Horology",
    city: { en: "Shiraz", fa: "شیراز" },
    address: { en: "Zand Blvd.", fa: "بلوار زند" },
    phone: "+98 71 0000 0004",
    mapQuery: "Zand Blvd Shiraz",
  },
  {
    name: "Dubai Mall Partner",
    city: { en: "Dubai", fa: "دبی" },
    address: { en: "The Dubai Mall, Fashion Ave.", fa: "دبی مال، فشن اونیو" },
    phone: "+971 4 000 0005",
    mapQuery: "Dubai Mall Fashion Avenue",
  },
];
