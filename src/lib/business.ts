/** Real contact details of the business — the only place they are written. */
export const business = {
  phone: "09174800200",
  phoneIntl: "+989174800200",
  phoneDisplay: { en: "+98 917 480 0200", fa: "۰۹۱۷ ۴۸۰ ۰۲۰۰" },
  city: { en: "Shiraz", fa: "شیراز" },
  street: {
    en: "Unit 9, Amirieh 2 Complex, Hedayat junction, Poostchi St.",
    fa: "خیابان پوستچی، تقاطع هدایت، مجتمع امیریه ۲، واحد ۹",
  },
  mapQuery: "شیراز، خیابان پوستچی، تقاطع هدایت، مجتمع امیریه ۲",
  tehran: {
    city: { en: "Tehran", fa: "تهران" },
    street: {
      en: "No. 19, courtyard ground floor, Saray-e Chitsaz, 15 Khordad St.",
      fa: "خیابان ۱۵ خرداد، سرای چیت‌ساز، طبقه همکف حیاط، پلاک ۱۹",
    },
    mapQuery: "تهران، خیابان ۱۵ خرداد، سرای چیت ساز",
  },
  instagram: "daniel.caesar.watch",
  instagramUrl: "https://www.instagram.com/daniel.caesar.watch/",
} as const;

/** Every office, main one first. */
export const offices = [
  { city: business.city, street: business.street },
  { city: business.tehran.city, street: business.tehran.street },
];

export const officeLine = (o: (typeof offices)[number], locale: "en" | "fa") =>
  locale === "fa" ? `${o.city.fa}، ${o.street.fa}` : `${o.street.en}, ${o.city.en}`;

/** WhatsApp chat with the shop, opened with a ready-made message. */
export const whatsapp = (message?: string) =>
  `https://wa.me/${business.phoneIntl.slice(1)}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
