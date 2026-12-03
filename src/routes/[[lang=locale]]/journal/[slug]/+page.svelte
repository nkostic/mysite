<script lang="ts">
  import Glyph from "$lib/Glyph.svelte";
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

<PageHead title={`${data.post.title} ${t.site.titleSuffix}`} description={data.post.summary} type="article" />

<header class="site-header">
  <a class="mark" href={i18n.path("/")} aria-label={t.common.homeAria}>NK</a>
  <p>{t.journal.headerLabel}</p>
  <div class="header-end"><LanguageSwitcher /><a class="back" href={i18n.path("/journal/")}><Glyph name="left" /> {t.common.allNotes}</a></div>
</header>

<div class="layout">
  <main id="main-content" tabindex="-1">
    <header class="article-header">
      <nav class="crumbs" aria-label={t.article.breadcrumb}>
        <a href={i18n.path("/journal/")}>{t.article.journalLabel}</a><span class="sep" aria-hidden="true">/</span><span>{data.post.tags[0]}</span>
      </nav>
      <h1 lang={data.post.contentLang}>{data.post.title}</h1>
      <p class="summary" lang={data.post.contentLang}>{data.post.summary}</p>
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
      {#if data.fallback}<p class="archived-notice" role="note"><span>EN</span>{t.article.englishOnly}</p>{/if}
    </header>

    <article class="prose" lang={data.post.contentLang} bind:this={prose} use:galleryImages use:scrollableCode={t.article.codeLabel}>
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
  <a href={i18n.path("/journal/")}><Glyph name="left" /> {t.article.backToJournal}</a>
  <a href={i18n.path("/")}>{t.site.name}</a>
</footer>

<style>
  /* Reading page in the home page's voice: bold tight sans headings, small uppercase labels, round marks, pill chips, 2px rules. */
  :global(*) { box-sizing: border-box; }
  :global(html) { scroll-behavior: smooth; scroll-padding-top: 24px; }
  :global(body) { margin: 0; background: var(--paper); color: var(--ink); font-family: Inter, "Helvetica Neue", Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; }
  :global(a) { color: inherit; }
  :global(::selection) { background: var(--ink); color: var(--on-ink); }

  .layout, .foot { --mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace; --reading: #3f3f3b; }
  :global(:root[data-theme="dark"]) :is(.layout, .foot) { --reading: #c2c3be; }
  @media (prefers-color-scheme: dark) { :global(:root:not([data-theme="light"])) :is(.layout, .foot) { --reading: #c2c3be; } }

  .site-header { min-height: 84px; padding: 0 48px; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; border-bottom: 2px solid; text-transform: uppercase; font-size: 11px; font-weight: 700; letter-spacing: .12em; }
  .site-header p { margin: 0; }
  .mark { width: 42px; height: 42px; border: 2px solid; border-radius: 50%; display: grid; place-items: center; text-decoration: none; letter-spacing: -.05em; }
  .header-end { justify-self: end; display: flex; align-items: center; gap: 24px; }
  .back { text-decoration: none; white-space: nowrap; }

  .label { text-transform: uppercase; font-size: 10px; font-weight: 750; letter-spacing: .14em; }

  .layout { width: min(100% - 96px, 1120px); margin: 0 auto; display: grid; grid-template-columns: minmax(0, 740px) 220px; justify-content: space-between; gap: 64px; padding: 56px 0 96px; }
  main { min-width: 0; }
  .crumbs { margin: 0 0 22px; color: var(--muted); text-transform: uppercase; font-size: 10px; font-weight: 750; letter-spacing: .14em; }
  .crumbs a { color: var(--ink); text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 3px; }
  .sep { margin: 0 .6em; }
  .crumbs a:hover { text-decoration-thickness: 2.5px; }
  h1 { margin: 0; font-size: clamp(40px, 6vw, 76px); line-height: .92; font-weight: 750; letter-spacing: -.055em; text-wrap: balance; }
  .summary { margin: 22px 0 0; color: var(--muted); font-size: 18px; line-height: 1.5; text-wrap: pretty; }
  .meta { margin-top: 26px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; text-transform: uppercase; font-size: 10px; font-weight: 750; letter-spacing: .14em; }
  .meta p { margin: 0; }
  .copy { min-height: 40px; display: inline-flex; align-items: center; gap: 8px; padding: 0 16px; border: 1.5px solid; border-radius: 999px; background: transparent; color: inherit; font: inherit; text-transform: inherit; letter-spacing: inherit; white-space: nowrap; cursor: pointer; transition: background .16s, color .16s; }
  .copy:hover { background: var(--ink); color: var(--on-ink); }
  .tags { margin: 16px 0 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 6px; }
  .tags li { padding: 5px 11px; border: 1px solid; border-radius: 999px; text-transform: uppercase; font-size: 9px; font-weight: 750; letter-spacing: .14em; }
  .archived-notice { margin: 22px 0 0; padding: 14px 16px; display: flex; gap: 12px; align-items: baseline; border: 2px solid; color: var(--reading); font-size: 14px; line-height: 1.5; }
  .archived-notice span { flex: none; text-transform: uppercase; font-size: 10px; font-weight: 750; letter-spacing: .14em; color: var(--ink); }
  .article-header { padding-bottom: 32px; border-bottom: 2px solid; }

  .prose { padding-top: 8px; color: var(--reading); font-size: 17px; line-height: 1.7; overflow-wrap: break-word; }
  .prose :global(p) { margin: 1.15em 0; }
  .prose :global(:is(h2, h3, h4)) { color: var(--ink); font-weight: 750; letter-spacing: -.035em; scroll-margin-top: 24px; }
  .prose :global(h2) { margin: 2em 0 .6em; font-size: clamp(26px, 3vw, 34px); line-height: 1.05; }
  .prose :global(h3) { margin: 1.8em 0 .5em; font-size: 20px; line-height: 1.25; letter-spacing: -.02em; }
  .prose :global(strong) { color: var(--ink); font-weight: 700; }
  .prose :global(a) { color: var(--ink); text-decoration-thickness: 1.5px; text-underline-offset: 3px; }
  .prose :global(:is(ul, ol)) { padding-left: 1.3em; }
  .prose :global(li) { margin: .35em 0; }
  .prose :global(li::marker) { color: var(--muted); }
  .prose :global(blockquote) { margin: 1.6em 0; padding: 2px 0 2px 20px; border-left: 2px solid var(--ink); color: var(--ink); font: italic 400 clamp(22px, 2.4vw, 28px)/1.3 var(--serif-display); letter-spacing: -.01em; }
  .prose :global(hr) { margin: 2.4em 0; border: 0; border-top: 2px solid var(--ink); }
  .prose :global(img) { width: 100%; height: auto; margin: 1.6em 0; display: block; border-radius: 10px; }
  .prose :global(iframe) { width: 100%; max-width: 100%; aspect-ratio: 16 / 9; height: auto; border: 0; border-radius: 10px; }
  .prose :global(pre) { max-width: 100%; overflow-x: auto; margin: 1.4em 0; padding: 16px 18px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface-soft); color: var(--muted-strong); font: 14px/1.7 var(--mono); }
  .prose :global(code) { font-family: var(--mono); font-size: .86em; }
  .prose :global(:not(pre) > code) { padding: .12em .4em; border: 1px solid var(--line); border-radius: 4px; background: var(--surface-soft); color: var(--ink); }
  .prose :global(pre code) { font-size: inherit; }
  /* logos keep a modest size, centred */
  .prose :global(img.logo) { width: auto; height: clamp(72px, 9vw, 104px); margin: 1.6em auto; padding: 16px; object-fit: contain; box-sizing: content-box; max-width: calc(100% - 32px); background: #f5f4ef; }
  .prose :global(img.logo.wide) { height: clamp(56px, 7vw, 80px); }

  .toc { position: sticky; top: 24px; align-self: start; padding-top: 6px; font-size: 14px; }
  .toc p { margin: 0 0 14px; text-transform: uppercase; font-size: 10px; font-weight: 750; letter-spacing: .14em; }
  .toc ol { margin: 0; padding: 0; list-style: none; border-left: 2px solid var(--line); }
  .toc a { display: block; margin-left: -2px; padding: 6px 0 6px 14px; border-left: 2px solid transparent; color: var(--muted); line-height: 1.35; text-decoration: none; }
  .toc a:hover { color: var(--ink); }
  .toc a[aria-current="location"] { border-left-color: var(--ink); color: var(--ink); font-weight: 600; }

  .foot { width: min(100% - 96px, 1120px); margin: 0 auto; padding: 26px 0 44px; display: flex; justify-content: space-between; gap: 16px; border-top: 2px solid; text-transform: uppercase; font-size: 11px; font-weight: 700; letter-spacing: .12em; }
  .foot a { text-decoration: none; }
  .foot a:hover { text-decoration: underline; text-underline-offset: 3px; }

  @media (max-width: 1100px) {
    .layout { grid-template-columns: minmax(0, 740px); justify-content: center; }
    .toc { display: none; }
  }
  @media (max-width: 680px) {
    .site-header { min-height: 72px; padding: 0 18px; grid-template-columns: 1fr 1fr; }
    .site-header p { display: none; }
    .layout, .foot { width: calc(100% - 36px); }
    .layout { padding-top: 34px; }
    .summary { font-size: 16px; }
    .prose { font-size: 16px; }
    .prose :global(pre) { margin-inline: -18px; border-radius: 0; border-inline: 0; }
  }
  @media (prefers-reduced-motion: reduce) { :global(html) { scroll-behavior: auto; } }
</style>
