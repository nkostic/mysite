import type { Locale } from "$lib/i18n";
import { getAllPosts, getPosts, type Post } from "$lib/posts";

// Full-text search in the browser. Article text is only downloaded the first time someone searches.
const sources = import.meta.glob("./content/posts/*.md", { query: "?raw", import: "default" }) as Record<string, () => Promise<string>>;
const bodies = new Map<Locale, Promise<Map<string, string>>>();

/** Lowercase and strip accents, so "Calgary" matches "calgary" and "c" matches "č", "ć". */
const fold = (value: string) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/gu, "").replace(/đ/gu, "d");

function toText(markdown: string) {
  return markdown
    .replace(/^---[\s\S]*?---/u, " ")
    .replace(/<script[\s\S]*?<\/script>/gu, " ")
    .replace(/<style[\s\S]*?<\/style>/gu, " ")
    .replace(/<[^>]+>/gu, " ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/gu, "$1")
    .replace(/[#*_`>|]/gu, " ")
    .replace(/\s+/gu, " ");
}

function loadBodies(locale: Locale) {
  let pending = bodies.get(locale);
  if (!pending) {
    const suffix = locale === "en" ? "" : `.${locale}`;
    pending = Promise.all(getAllPosts(locale).map(async (post) => {
      const load = sources[`./content/posts/${post.slug}${suffix}.md`] ?? sources[`./content/posts/${post.slug}.md`];
      return [post.slug, load ? fold(toText(await load())) : ""] as const;
    })).then((entries) => new Map(entries));
    bodies.set(locale, pending);
  }
  return pending;
}

/**
 * Searches the title, summary, tags and full text of the locale's articles. Every word of the query must
 * appear somewhere. Matches in the title or tags rank above matches only in the text. Empty query: all articles.
 * Archived articles are left out unless `includeArchived` is set (only the journal page offers that).
 */
export async function searchArticles(locale: Locale, value: string, { includeArchived = false } = {}): Promise<Post[]> {
  const posts = includeArchived ? getAllPosts(locale) : getPosts(locale);
  const words = fold(value).split(/\s+/u).filter(Boolean);
  if (!words.length) return posts;
  const text = await loadBodies(locale);
  return posts
    .map((post, index) => {
      const heading = fold([post.title, post.summary, ...post.tags].join(" "));
      const body = text.get(post.slug) ?? "";
      if (!words.every((word) => heading.includes(word) || body.includes(word))) return null;
      const score = words.reduce((sum, word) => sum + (fold(post.title).includes(word) ? 4 : 0) + (heading.includes(word) ? 2 : 0) + (body.includes(word) ? 1 : 0), 0);
      return { post, score, index };
    })
    .filter((hit) => hit !== null)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((hit) => hit.post);
}
