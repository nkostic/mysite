import { error } from "@sveltejs/kit";
import type { Component } from "svelte";
import { defaultLocale, localeFromParam, locales } from "$lib/i18n";
import { getPost, slugs } from "$lib/posts";
import type { EntryGenerator, PageLoad } from "./$types";

export const prerender = true;

const articles = import.meta.glob<{ default: Component }>("/src/lib/content/posts/*.md");
const sources = import.meta.glob<string>("/src/lib/content/posts/*.md", { query: "?raw", import: "default" });

export const entries: EntryGenerator = () => slugs.flatMap((slug) => locales.map((code) => (code === defaultLocale ? { slug } : { lang: code, slug })));

export const load: PageLoad = async ({ params }) => {
  const locale = localeFromParam(params.lang);
  const post = getPost(locale, params.slug);
  if (!post) error(404, "Article not found");

  // Articles without a translation (the archived ones) show the English text, marked as English.
  const translated = locale !== defaultLocale && `/src/lib/content/posts/${params.slug}.${locale}.md` in articles;
  const suffix = translated ? `.${locale}` : "";
  const fallback = locale !== defaultLocale && !translated;
  const loadArticle = articles[`/src/lib/content/posts/${params.slug}${suffix}.md`];
  if (!loadArticle) error(404, "Article not found");

  // The Markdown source feeds the reading time and the "Copy as Markdown" button.
  const markdown = (await sources[`/src/lib/content/posts/${params.slug}${suffix}.md`]()).replace(/^---[\s\S]*?---\s*/u, "").replace(/<script[\s\S]*?<\/script>\s*/gu, "").replace(/^<[A-Z][^>]*\/>\s*$/gmu, "").trim();
  const words = markdown.replace(/<[^>]+>/gu, " ").replace(/[#*_`>\[\]()!-]/gu, " ").split(/\s+/u).filter(Boolean).length;
  // Japanese has no spaces between words: count its characters instead (about 500 a minute).
  const cjk = (markdown.match(/[぀-ヿ㐀-鿿＀-￯]/gu) ?? []).length;
  const minutes = Math.max(1, Math.round(words / 220 + cjk / 500));

  return { post, Article: (await loadArticle()).default, markdown, minutes, fallback };
};
