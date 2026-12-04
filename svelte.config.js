import adapter from "@sveltejs/adapter-static";
import { mdsvex } from "mdsvex";

/** @type {import('@sveltejs/kit').Config} */
const config = {
  extensions: [".svelte", ".svx", ".md"],
  preprocess: [mdsvex({ extensions: [".svx", ".md"], highlight: false })],
  kit: {
    files: {
      assets: "public",
    },
    prerender: {
      // "*" covers every route without required parameters. Each language home is listed so the crawler
      // starts from it too, and the feeds are endpoints that no page links to directly.
      entries: ["*", "/feed.xml", "/sitemap.xml", ...["sr", "sl", "es", "it", "pt", "de", "ja"].flatMap((code) => [`/${code}/`, `/${code}/feed.xml`])],
    },
    adapter: adapter({
      pages: "dist/client",
      assets: "dist/client",
      fallback: "404.html",
      precompress: false,
      strict: true,
    }),
  },
};

export default config;
