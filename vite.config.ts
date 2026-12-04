import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig, type Plugin } from "vite";

/**
 * `virtual:post-meta`: the front matter flags of the English article files, read at build time, so the
 * site can tell which articles are archived without shipping their content to every page.
 */
function postMeta(): Plugin {
  const id = "virtual:post-meta";
  const resolved = `\0${id}`;
  const dir = resolve("src/lib/content/posts");
  return {
    name: "post-meta",
    resolveId: (source) => (source === id ? resolved : undefined),
    load(loaded) {
      if (loaded !== resolved) return;
      const meta: Record<string, { archived: boolean }> = {};
      for (const file of readdirSync(dir)) {
        if (!/^[^.]+\.md$/.test(file)) continue;   // English files only: <slug>.md
        const path = resolve(dir, file);
        this.addWatchFile(path);
        const frontMatter = readFileSync(path, "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
        meta[file.slice(0, -3)] = { archived: /^archived:\s*true\s*$/m.test(frontMatter) };
      }
      return `export default ${JSON.stringify(meta)};`;
    },
    handleHotUpdate({ file, server }) {
      if (!file.startsWith(dir)) return;
      const module = server.moduleGraph.getModuleById(resolved);
      if (module) server.moduleGraph.invalidateModule(module);
    },
  };
}

export default defineConfig({
  plugins: [postMeta(), sveltekit()],
});
