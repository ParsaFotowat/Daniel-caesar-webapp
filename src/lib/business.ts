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
  instagram: "daniel.caesar.watch",
  instagramUrl: "https://www.instagram.com/daniel.caesar.watch/",
} as const;

/** WhatsApp chat with the shop, opened with a ready-made message. */
export const whatsapp = (message?: string) =>
  `https://wa.me/${business.phoneIntl.slice(1)}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
