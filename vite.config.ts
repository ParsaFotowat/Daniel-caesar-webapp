import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { models } from "./src/lib/catalog-data";
import { archive, restocked } from "./src/lib/catalog-archive";

// Iran-host edition: the whole site is rendered to plain HTML files at build time
// (dist/client), so any PHP host can serve it. Warranty data lives in MySQL behind
// public/api/*.php. Pages that depend on the URL at run time (/warranty/<code>)
// are served by the SPA shell (_shell.html) through the .htaccess fallback.
const pages = ["/", "/watches", ...[...models, ...restocked, ...archive].map((m) => `/watches/${m.slug}`), "/retailers", "/contact", "/warranty", "/admin", "/sitemap.xml"];

const SHELL_MASK = "/?spa-shell";

export default defineConfig({
  plugins: [
    tailwindcss(),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tanstackStart({
      server: { entry: "server" },
      importProtection: { behavior: "error", client: { files: ["**/server/**"], specifiers: ["server-only"] } },
      pages: pages.map((path) => ({ path })),
      // Query-string variants (/watches?g=men) are the same page, filtered in the browser, so they are not written.
      prerender: { enabled: true, crawlLinks: true, autoSubfolderIndex: true, failOnError: true, filter: (p) => !p.path.includes("?") || p.path === SHELL_MASK },
      // The shell is a separate mask path so it never replaces the real home page.
      spa: { enabled: true, maskPath: SHELL_MASK, prerender: { outputPath: "/_shell", crawlLinks: false } },
    }),
    viteReact(),
  ],
  css: { transformer: "lightningcss" },
  resolve: {
    alias: { "@": `${process.cwd()}/src` },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core"],
  },
  server: { port: 3000 },
});
