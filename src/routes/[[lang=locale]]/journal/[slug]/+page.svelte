<script lang="ts">
  import { onMount } from "svelte";
  import type { PageData } from "./$types";
  import ArticleComments from "$lib/ArticleComments.svelte";
  import { galleryImages } from "$lib/gallery.svelte";
  import LanguageSwitcher from "$lib/LanguageSwitcher.svelte";
  import PageHead from "$lib/PageHead.svelte";
  import { SITE_ORIGIN } from "$lib/i18n";
  import { i18n } from "$lib/i18n/state.svelte";
  import { siteConfig } from "$lib/site-config";

  let { data }: { data: PageData } = $props();
  const t = $derived(i18n.t);
  const Article = $derived(data.Article);

  // Code blocks scroll sideways on small screens; make them reachable and scrollable from the keyboard.
  function scrollableCode(node: HTMLElement, label: string) {
    const apply = () => {
      const all = [...node.querySelectorAll<HTMLElement>("pre")];
      // numbered when there are several, so each region has its own name
      all.forEach((pre, index) => { pre.tabIndex = 0; pre.setAttribute("role", "region"); pre.setAttribute("aria-label", all.length > 1 ? `${label} ${index + 1}` : label); });
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(node, { childList: true, subtree: true });
    return { destroy: () => observer.disconnect() };
  }

  // "On this page": the article section headings, with the one being read highlighted.
  let prose: HTMLElement;
  let sections = $state<{ id: string; text: string }[]>([]);
  let current = $state("");
  const slugify = (text: string) => text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/gu, "").replace(/[^a-z0-9]+/gu, "-").replace(/^-|-$/gu, "");
  onMount(() => {
    const headings = [...prose.querySelectorAll<HTMLHeadingElement>("h2")];
    const used = new Set<string>();
    sections = headings.map((heading) => {
      let id = heading.id || slugify(heading.textContent ?? "") || "section";
      while (used.has(id)) id += "-2";
      used.add(id);
      heading.id = id;
      return { id, text: heading.textContent?.trim() ?? "" };
    });
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]) current = visible[0].target.id;
    }, { rootMargin: "0px 0px -70% 0px" });
    headings.forEach((heading) => observer.observe(heading));
    return () => observer.disconnect();
  });

  let copied = $state(false);
  async function copyMarkdown() {
    try {
      await navigator.clipboard.writeText(`# ${data.post.title}\n\n${data.markdown}`);
      copied = true;
      setTimeout(() => (copied = false), 2000);
    } catch {
      copied = false;
    }
  }
</script>

<svelte:head>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=swap" />
</svelte:head>

<PageHead title={`${data.post.title} ${t.site.titleSuffix}`} description={data.post.summary} type="article" />

<header class="bar">
  <a class="brand" href={i18n.path("/")}><span class="mark" aria-hidden="true">NK</span><span class="brand-name">{t.site.name}</span></a>
  <div class="bar-end"><LanguageSwitcher /><a class="back" href={i18n.path("/journal/")}><span aria-hidden="true">←</span> {t.common.allNotes}</a></div>
</header>

<div class="layout">
  <main id="main-content" tabindex="-1">
    <header class="article-header">
      <nav class="crumbs" aria-label={t.article.breadcrumb}>
        <a href={i18n.path("/journal/")}>{t.article.journalLabel}</a><span class="sep" aria-hidden="true">/</span><span>{data.post.tags[0]}</span>
      </nav>
      <h1>{data.post.title}</h1>
      <p class="summary">{data.post.summary}</p>
      <div class="meta">
        <p><time datetime={data.post.date}>{data.post.displayDate}</time><span class="sep" aria-hidden="true">·</span>{t.article.minRead(data.minutes)}</p>
        <button type="button" class="copy" onclick={copyMarkdown} aria-live="polite">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>
          {copied ? t.article.copied : t.article.copyMarkdown}
        </button>
      </div>
      <ul class="tags" aria-label={t.article.tags}>
        {#each data.post.tags as tag}<li>{tag}</li>{/each}
      </ul>
      {#if data.post.archived}<p class="archived-notice" role="note"><span>{t.journal.archivedTag}</span>{t.article.archivedNotice}</p>{/if}
    </header>

    <article class="prose" bind:this={prose} use:galleryImages use:scrollableCode={t.article.codeLabel}>
      <Article />
    </article>

    {#if siteConfig.features.atprotoComments}
      <ArticleComments subject={`${SITE_ORIGIN}/journal/${data.post.slug}/`} />
    {/if}
  </main>

  {#if sections.length > 1}
    <aside class="toc" aria-labelledby="toc-title">
      <p id="toc-title">{t.article.onThisPage}</p>
      <ol>
        {#each sections as section}
          <li><a href={`#${section.id}`} aria-current={current === section.id ? "location" : undefined}>{section.text}</a></li>
        {/each}
      </ol>
    </aside>
  {/if}
</div>

<footer class="foot">
  <a href={i18n.path("/journal/")}><span aria-hidden="true">←</span> {t.article.backToJournal}</a>
  <a href={i18n.path("/")}>{t.site.name}</a>
</footer>

<style>
  /* A quiet reading page: small type, grey body text, monospace details, hairline borders. */
  :global(*) { box-sizing: border-box; }
  :global(html) { scroll-behavior: smooth; scroll-padding-top: 24px; }
  :global(body) { margin: 0; background: var(--paper); color: var(--ink); -webkit-font-smoothing: antialiased; }
  :global(a) { color: inherit; }
  :global(::selection) { background: var(--ink); color: var(--on-ink); }

  .bar, .layout, .foot { --sans: Geist, Inter, system-ui, -apple-system, sans-serif; --mono: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace; --reading: #4a4a46; font-family: var(--sans); }
  :global(:root[data-theme="dark"]) :is(.bar, .layout, .foot) { --reading: #b4b5b0; }
  @media (prefers-color-scheme: dark) { :global(:root:not([data-theme="light"])) :is(.bar, .layout, .foot) { --reading: #b4b5b0; } }

  .bar { height: 56px; padding: 0 24px; display: flex; align-items: center; justify-content: space-between; gap: 16px; border-bottom: 1px solid var(--line); font-family: var(--mono); font-size: 13px; }
  .brand { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; }
  .mark { width: 28px; height: 28px; display: grid; place-items: center; border: 1px solid var(--line-strong); border-radius: 6px; font: 600 11px/1 var(--sans); letter-spacing: -.02em; }
  .bar-end { display: flex; align-items: center; gap: 20px; }
  .back { text-decoration: none; color: var(--muted); }
  .back:hover { color: var(--ink); }

  .layout { width: min(100% - 48px, 1060px); margin: 0 auto; display: grid; grid-template-columns: minmax(0, 720px) 220px; justify-content: space-between; gap: 64px; padding: 40px 0 96px; }
  main { min-width: 0; }
  .crumbs { margin: 0 0 16px; color: var(--muted); font: 13px/1.5 var(--mono); }
  .crumbs a { text-decoration: none; }
  .sep { margin: 0 .5em; }
  .crumbs a:hover { color: var(--ink); text-decoration: underline; text-underline-offset: 3px; }
  h1 { margin: 0; font-size: clamp(26px, 3vw, 32px); line-height: 1.2; font-weight: 600; letter-spacing: -.012em; text-wrap: balance; }
  .summary { margin: 14px 0 0; color: var(--reading); font-size: 17px; line-height: 1.6; text-wrap: pretty; }
  .meta { margin-top: 20px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; color: var(--muted); font: 13px/1.5 var(--mono); }
  .meta p { margin: 0; }
  .copy { min-height: 36px; display: inline-flex; align-items: center; gap: 8px; padding: 0 12px; border: 1px solid var(--line); border-radius: 6px; background: transparent; color: var(--muted-strong); font: inherit; cursor: pointer; }
  .copy:hover { border-color: var(--line-strong); color: var(--ink); }
  .tags { margin: 16px 0 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 6px; }
  .tags li { padding: 3px 9px; border: 1px solid var(--line); border-radius: 6px; color: var(--muted); font: 12px/1.6 var(--mono); }
  .archived-notice { margin: 20px 0 0; padding: 12px 14px; display: flex; gap: 10px; align-items: baseline; border: 1px solid var(--line); border-radius: 8px; color: var(--reading); font-size: 14px; line-height: 1.5; }
  .archived-notice span { flex: none; color: var(--muted); font: 500 11px/1 var(--mono); letter-spacing: .08em; text-transform: uppercase; }
  .article-header { padding-bottom: 28px; border-bottom: 1px solid var(--line); }

  .prose { padding-top: 8px; color: var(--reading); font-size: 16px; line-height: 1.7; overflow-wrap: break-word; }
  .prose :global(p) { margin: 1.1em 0; }
  .prose :global(:is(h2, h3, h4)) { color: var(--ink); font-weight: 600; letter-spacing: -.01em; scroll-margin-top: 24px; }
  .prose :global(h2) { margin: 2.2em 0 .7em; padding-bottom: .45em; border-bottom: 1px solid var(--line); font-size: 21px; line-height: 1.3; }
  .prose :global(h3) { margin: 1.8em 0 .5em; font-size: 17px; line-height: 1.4; }
  .prose :global(strong) { color: var(--ink); font-weight: 600; }
  .prose :global(a) { color: var(--ink); text-decoration-thickness: 1px; text-underline-offset: 3px; text-decoration-color: var(--line-strong); }
  .prose :global(a:hover) { text-decoration-color: currentColor; }
  .prose :global(:is(ul, ol)) { padding-left: 1.3em; }
  .prose :global(li) { margin: .35em 0; }
  .prose :global(li::marker) { color: var(--muted); }
  .prose :global(blockquote) { margin: 1.4em 0; padding: 2px 0 2px 16px; border-left: 2px solid var(--line-strong); color: var(--muted-strong); }
  .prose :global(hr) { margin: 2.4em 0; border: 0; border-top: 1px solid var(--line); }
  .prose :global(img) { width: 100%; height: auto; margin: 1.6em 0; display: block; border: 1px solid var(--line); border-radius: 8px; }
  .prose :global(iframe) { width: 100%; max-width: 100%; aspect-ratio: 16 / 9; height: auto; border: 1px solid var(--line); border-radius: 8px; }
  .prose :global(pre) { max-width: 100%; overflow-x: auto; margin: 1.4em 0; padding: 16px 18px; border: 1px solid var(--line); border-radius: 8px; background: var(--surface-soft); color: var(--muted-strong); font: 14px/1.7 var(--mono); }
  .prose :global(code) { font-family: var(--mono); font-size: .86em; }
  .prose :global(:not(pre) > code) { padding: .12em .4em; border: 1px solid var(--line); border-radius: 4px; background: var(--surface-soft); color: var(--ink); }
  .prose :global(pre code) { font-size: inherit; }
  /* logos keep a modest size, centred */
  .prose :global(img.logo) { width: auto; height: clamp(72px, 9vw, 104px); max-width: 100%; margin: 1.6em auto; padding: 16px; object-fit: contain; box-sizing: content-box; max-width: calc(100% - 32px); background: #f5f4ef; }
  .prose :global(img.logo.wide) { height: clamp(56px, 7vw, 80px); }

  .toc { position: sticky; top: 24px; align-self: start; padding-top: 4px; font-family: var(--mono); font-size: 13px; }
  .toc p { margin: 0 0 12px; color: var(--muted); font-size: 11px; letter-spacing: .08em; text-transform: uppercase; }
  .toc ol { margin: 0; padding: 0; list-style: none; border-left: 1px solid var(--line); }
  .toc a { display: block; margin-left: -1px; padding: 5px 0 5px 12px; border-left: 1px solid transparent; color: var(--muted); font-family: var(--sans); line-height: 1.4; text-decoration: none; }
  .toc a:hover { color: var(--ink); }
  .toc a[aria-current="location"] { border-left-color: var(--ink); color: var(--ink); }

  .foot { width: min(100% - 48px, 1060px); margin: 0 auto; padding: 24px 0 40px; display: flex; justify-content: space-between; gap: 16px; border-top: 1px solid var(--line); color: var(--muted); font-family: var(--mono); font-size: 13px; }
  .foot a { text-decoration: none; }
  .foot a:hover { color: var(--ink); }

  @media (max-width: 1100px) {
    .layout { grid-template-columns: minmax(0, 720px); justify-content: center; }
    .toc { display: none; }
  }
  @media (max-width: 680px) {
    .bar { padding: 0 16px; }
    .brand-name { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
    .layout, .foot { width: calc(100% - 32px); }
    .layout { padding-top: 28px; }
    .summary { font-size: 16px; }
    .prose :global(pre) { margin-inline: -16px; border-radius: 0; border-inline: 0; }
  }
  @media (prefers-reduced-motion: reduce) { :global(html) { scroll-behavior: auto; } }
</style>
