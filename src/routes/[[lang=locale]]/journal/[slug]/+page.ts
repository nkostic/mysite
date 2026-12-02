import { error } from "@sveltejs/kit";
import type { Component } from "svelte";
import { defaultLocale } from "$lib/i18n";
import { getPost, slugs } from "$lib/posts";
import type { EntryGenerator, PageLoad } from "./$types";

export const prerender = true;

const articles = import.meta.glob<{ default: Component }>("/src/lib/content/posts/*.md");
const sources = import.meta.glob<string>("/src/lib/content/posts/*.md", { query: "?raw", import: "default" });

export const entries: EntryGenerator = () => slugs.flatMap((slug) => [{ slug }, { lang: "sr", slug }]);

export const load: PageLoad = async ({ params }) => {
  const locale = params.lang === "sr" ? "sr" : defaultLocale;
  const post = getPost(locale, params.slug);
  if (!post) error(404, "Article not found");

  const suffix = locale === defaultLocale ? "" : `.${locale}`;
  const loadArticle = articles[`/src/lib/content/posts/${params.slug}${suffix}.md`];
  if (!loadArticle) error(404, "Article not found");

  // The Markdown source feeds the reading time and the "Copy as Markdown" button.
  const markdown = (await sources[`/src/lib/content/posts/${params.slug}${suffix}.md`]()).replace(/^---[\s\S]*?---\s*/u, "").replace(/<script[\s\S]*?<\/script>\s*/gu, "").replace(/^<[A-Z][^>]*\/>\s*$/gmu, "").trim();
  const words = markdown.replace(/<[^>]+>/gu, " ").replace(/[#*_`>\[\]()!-]/gu, " ").split(/\s+/u).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 220));

  return { post, Article: (await loadArticle()).default, markdown, minutes };
};
