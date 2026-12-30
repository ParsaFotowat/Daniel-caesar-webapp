import { createFileRoute } from "@tanstack/react-router";
import { allModels } from "@/lib/catalog";

const pages: { path: string; images: { src: string; title: string }[] }[] = [
  { path: "/", images: [] },
  { path: "/watches", images: [] },
  // Every colour photo is listed so Google Images can show them for "ساعت دنیل سزار" searches.
  ...allModels.map((m) => ({
    path: `/watches/${m.slug}`,
    images: m.variants.map((v) => ({ src: v.image, title: `ساعت دنیل سزار ${m.ref} — ${v.dial.fa}` })),
  })),
  { path: "/retailers", images: [] },
  { path: "/contact", images: [] },
  { path: "/warranty", images: [] },
];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: ({ request }) => {
        // SITE_URL is set for the static Iran-host build, where this file is generated once at build time.
        const origin = process.env["SITE_URL"] ?? new URL(request.url).origin;
        const today = new Date().toISOString().slice(0, 10);
        const urls = pages.map(({ path, images }) => [
          `  <url><loc>${origin}${path}</loc><lastmod>${today}</lastmod><changefreq>${path.startsWith("/watches/") ? "monthly" : "weekly"}</changefreq><priority>${path === "/" ? "1.0" : path === "/watches" ? "0.9" : "0.7"}</priority>`,
          ...images.map((i) => `    <image:image><image:loc>${origin}${i.src}</image:loc><image:title>${esc(i.title)}</image:title></image:image>`),
          "  </url>",
        ].join("\n"));
        const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join("\n")}\n</urlset>\n`;
        return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
      },
    },
  },
});
