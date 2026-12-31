import { business } from "@/lib/business";
import heroImage from "@/assets/meridian-hero.jpg";
import collectionImage from "@/assets/collection-showroom.jpg";
import movementImage from "@/assets/movement-macro.jpg";
import journalImage from "@/assets/watchmaker-journal.jpg";
import dialDetailImage from "@/assets/dial-detail.jpg";
import calibreDetailImage from "@/assets/calibre-detail.jpg";
import { archive, restocked } from "./catalog-archive";
import { models as coded } from "./catalog-data";

export type Locale = "en" | "fa";
export type Localized = { en: string; fa: string };

export type Gender = "men" | "women" | "set";
export type Shape = "round" | "square" | "rectangular" | "cushion" | "tonneau" | "polygon";
export type Strap = "steel" | "leather" | "silicone" | "fabric";

/** One colour of a model. `code` is the colour code printed under the photo (last 3 digits of the Holoo barcode); sets have two, e.g. "446/455". */
export type WatchVariant = {
  code: string;
  barcodes: string[];
  /** Possible codes per watch, when the photo does not tell which one it is. */
  options?: string[][];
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
  /** Earlier model, out of stock: no price or colour codes, and photographed in a scene instead of on white. */
  archived?: boolean;
  /** Photographed in a scene instead of on white. */
  scene?: boolean;
  /** Extra photos shown on the model's page. */
  gallery?: string[];
};

export { archive };

/** The current range. */
export const models: WatchModel[] = [...coded, ...restocked];

/** Photographed in a scene: photos fill the frame and colours go by name instead of code. */
export const isScenic = (m: WatchModel) => Boolean(m.scene || m.archived);

/** Not for sale at the moment, whatever Holoo says. */
export const isGone = (m: WatchModel, v: WatchVariant) =>
  Boolean(m.archived || (m.scene && !v.options && v.barcodes.length === 0));

/** Everything that has a page: the current range first. */
export const allModels: WatchModel[] = [...models, ...archive];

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

export const getModel = (slug: string) => allModels.find((m) => m.slug === slug.toLowerCase());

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
  men: "/watches/cut/1436g-510.webp?v=2",
  men2: "/watches/cut/1434g-568.webp?v=2",
  men3: "/watches/cut/1438g-531.webp?v=2",
  menTile: "/watches/cut/1447g-474.webp?v=2",
  women: "/watches/cut/1470l-301.webp?v=2",
  women2: "/watches/cut/1452l-146.webp?v=2",
  women3: "/watches/cut/1461l-212.webp?v=2",
  womenTile: "/watches/cut/1474l-586.webp?v=2",
  set: "/watches/cut/1432gl-448-457.webp?v=2",
  set2: "/watches/cut/1432gl-452-461.webp?v=2",
  setBanner: "/watches/cut/1432gl-446-455.webp?v=2",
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
  name: Localized;
  city: Localized;
  address: Localized;
  phone: Localized;
  tel: string;
  mapQuery: string;
};

// Only real, confirmed addresses belong here.
export const retailers: Retailer[] = [
  {
    name: { en: "Daniel Caesar — Shiraz office", fa: "دفتر دنیل سزار شیراز" },
    city: business.city,
    address: business.street,
    phone: business.phoneDisplay,
    tel: business.phoneIntl,
    mapQuery: business.mapQuery,
  },
  {
    name: { en: "Daniel Caesar — Tehran office", fa: "دفتر دنیل سزار تهران" },
    city: business.tehran.city,
    address: business.tehran.street,
    phone: business.phoneDisplay,
    tel: business.phoneIntl,
    mapQuery: business.tehran.mapQuery,
  },
];

/** Browsers keep photos for a month: raise this when the files change, so visitors get the new ones. */
const PHOTO_VERSION = 2;

/** Product photo for display: 720px for cards and swatches, 1200px for the large view. */
export function photo(path: string, large = false) {
  return `${large ? path.replace("/watches/", "/watches/lg/") : path}?v=${PHOTO_VERSION}`;
}
