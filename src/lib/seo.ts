import { business, offices } from "@/lib/business";

/** Search-engine helpers: absolute URLs, canonical links and schema.org data for Google. */
export const SITE_URL = "https://daniel-caesar.com";
export const BRAND_FA = "دنیل سزار";
export const BRAND_EN = "Daniel Caesar";

export const absolute = (path: string) => (path.startsWith("http") ? path : `${SITE_URL}${path}`);

/** Canonical link + og:url for one page. */
export const canonical = (path: string) => ({
  links: [{ rel: "canonical", href: absolute(path) }],
  meta: [{ property: "og:url", content: absolute(path) }],
});

/** The brand as Google should know it — every spelling people search for points at this site. */
export const brand = {
  "@type": "Brand",
  name: BRAND_FA,
  alternateName: [BRAND_EN, "ساعت دنیل سزار", "Daniel Caesar Watch", "Daniel Caesar Watches", "دنیل سزار ساعت"],
  logo: absolute("/brand/logo.png"),
  url: SITE_URL,
};

export const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: BRAND_FA,
  alternateName: brand.alternateName,
  url: SITE_URL,
  logo: absolute("/brand/logo-stacked.png"),
  description: "دنیل سزار (Daniel Caesar) برند ساعت مچی مردانه، زنانه و ست دونفره با گارانتی رسمی و کارت گارانتی QR.",
  telephone: business.phoneIntl,
  address: offices.map((o) => ({ "@type": "PostalAddress", streetAddress: o.street.fa, addressLocality: o.city.fa, addressCountry: "IR" })),
  sameAs: [business.instagramUrl],
  brand,
};

export const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: BRAND_FA,
  alternateName: [BRAND_EN, "ساعت دنیل سزار"],
  url: SITE_URL,
  inLanguage: ["fa-IR", "en"],
  publisher: { "@id": `${SITE_URL}/#organization` },
};

export const breadcrumbs = (items: [string, string][]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: absolute(path) })),
});
