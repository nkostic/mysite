<script lang="ts">
  import { onMount } from "svelte";
  import AsciiPortrait from "$lib/AsciiPortrait.svelte";
  import BlueskyMark from "$lib/BlueskyMark.svelte";
  import RevealText from "$lib/RevealText.svelte";
  import { galleryImages } from "$lib/gallery.svelte";
  import JourneyGlobe from "$lib/JourneyGlobe.svelte";
  import { countUp } from "$lib/count-up";
  import { distanceKm, formatCoordinate, places, type PlaceId } from "$lib/journey";
  import LanguageSwitcher from "$lib/LanguageSwitcher.svelte";
  import PageHead from "$lib/PageHead.svelte";
  import { articleEntries, fetchBlueskyPosts, sortJournalEntries, type JournalEntry } from "$lib/bluesky";
  import { i18n } from "$lib/i18n/state.svelte";
  import { getPosts, type Post } from "$lib/posts";
  import { searchArticles } from "$lib/search";
  import { siteConfig } from "$lib/site-config";

  const locale = i18n.locale;
  const t = i18n.t;
  const posts = getPosts(locale);

  let feed: JournalEntry[] = articleEntries(posts);
  let cinema: HTMLElement;
  let focusPlace: PlaceId | null = null;
  const km = Math.round(distanceKm(places[0], places[1]));
  const formatKm = (value: number) => new Intl.NumberFormat(i18n.locale === "sr" ? "sr-Latn" : "en-US").format(value);

  // Photos from outside, in /static images/outside (web sizes, metadata stripped). Text lives in i18n.
  const outside = [
    { file: "floe-lake", width: 1200, height: 900 },
    { file: "iceline-trail", width: 1200, height: 900 },
    { file: "ha-ling-peak", width: 1200, height: 675 },
    { file: "ski-run", width: 1200, height: 900 },
    { file: "bike-ride", width: 1200, height: 1600 },
    { file: "west-coast-trail-machinery", width: 1200, height: 1600 },
  ];
  const photo = (file: string, width: number, format: string) => `/images/outside/${file}-${width}.${format}`;

  // The hero photo drifts down and the headline lifts away as the page scrolls (--p goes 0 to 1).
  onMount(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      cinema.style.setProperty("--p", String(Math.min(1, Math.max(0, scrollY / (cinema.offsetHeight || 1)))));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    return () => { removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  });
  let query = "";
  let results: Post[] = [];
  let searching = false;
  let timer: ReturnType<typeof setTimeout>;
  let searchInput: HTMLInputElement;

  onMount(async () => {
    if (!siteConfig.features.blueskyPostsInJournal) return;

    try {
      feed = sortJournalEntries([...articleEntries(posts), ...await fetchBlueskyPosts()]);
    } catch {
      feed = articleEntries(posts);
    }
  });

  onMount(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInput.focus();
      }
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  });

  function queueSearch() {
    clearTimeout(timer);
    if (!query.trim()) {
      results = [];
      searching = false;
      return;
    }

    searching = true;
    const value = query;
    timer = setTimeout(async () => {
      const found = (await searchArticles(locale, value)).slice(0, 6);
      if (value !== query) return;   // a newer search has started
      results = found;
      searching = false;
    }, 120);
  }
</script>

<PageHead title={t.site.title} description={t.site.description} />

<header class="site-header over-photo">
  <a class="mark" href="#main-content" aria-label={t.common.homeAria}>NK</a>
  <p>{t.home.role}</p>
  <nav class="header-links" aria-label={t.home.primaryNav}>
    <a href="#journal">{t.home.journal} <span aria-hidden="true">↓</span></a>
    {#if siteConfig.features.blueskyPage}<a href={i18n.path("/bluesky/")}>{t.home.bluesky} <span aria-hidden="true">↗</span></a>{/if}
    <LanguageSwitcher />
  </nav>
</header>

<main id="main-content" tabindex="-1">
  <section class="cinema" aria-labelledby="hero-title" bind:this={cinema}>
    <!-- wide screens get Lake Louise, tall ones the West Coast Trail; the caption below follows the same rule -->
    <picture class="cinema-photo">
      <source media="(max-aspect-ratio: 4/5)" type="image/avif" srcset="{photo("hero-west-coast-trail", 800, "avif")} 800w, {photo("hero-west-coast-trail", 1200, "avif")} 1200w" sizes="100vw" />
      <source media="(max-aspect-ratio: 4/5)" type="image/webp" srcset="{photo("hero-west-coast-trail", 800, "webp")} 800w, {photo("hero-west-coast-trail", 1200, "webp")} 1200w" sizes="100vw" />
      <source type="image/avif" srcset="{photo("hero-lake-louise", 960, "avif")} 960w, {photo("hero-lake-louise", 1600, "avif")} 1600w, {photo("hero-lake-louise", 2400, "avif")} 2400w" sizes="100vw" />
      <source type="image/webp" srcset="{photo("hero-lake-louise", 960, "webp")} 960w, {photo("hero-lake-louise", 1600, "webp")} 1600w, {photo("hero-lake-louise", 2400, "webp")} 2400w" sizes="100vw" />
      <img src={photo("hero-lake-louise", 2400, "jpg")} alt="" width="2400" height="1800" fetchpriority="high" />
    </picture>
    <div class="cinema-shade" aria-hidden="true"></div>
    <div class="hero-copy">
      <p class="eyebrow">{t.home.eyebrow}</p>
      <h1 id="hero-title"><RevealText text={t.home.heroLine1} /><br /><span class="serif-accent"><RevealText text={`& ${t.home.heroLine2}`} start={1} /></span></h1>
      <p class="hero-note">{t.home.heroNote}</p>
    </div>
    <p class="cinema-caption"><span class="wide">{t.home.heroPlace}</span><span class="tall">{t.home.heroPlaceTall}</span></p>
    <a class="scroll-cue" href="#about" aria-label={t.home.scrollLabel}><span>{t.home.scroll}</span><i aria-hidden="true"></i></a>
  </section>

  <section class="about-row" id="about" aria-label={t.home.aboutAria}>
    <div class="statement">
      <p class="eyebrow">{t.home.aboutLabel}</p>
      <p class="intro">{t.home.intro}</p>
      <p class="profile-detail">{t.home.currently} <a href={i18n.path("/about/")}>{t.home.moreAbout}</a></p>
    </div>
    <aside class="profile" aria-label={t.home.photoAlt}>
      <AsciiPortrait class="profile-photo" src="/nenadkostic-2023.jpeg" alt={t.home.photoAlt} width={640} height={800} />
    </aside>
  </section>

  <section class="journey" aria-labelledby="journey-title">
    <div class="journey-head">
      <p class="eyebrow">{t.home.journeyLabel(places.length)}</p>
      <h2 id="journey-title"><RevealText text={t.home.journeyHeading1} /> <span class="serif-accent"><RevealText text={t.home.journeyHeading2} start={2} /></span></h2>
      <p class="journey-intro">{t.home.journeyIntro}</p>
    </div>
    <div class="journey-body">
      <dl class="journey-stats">
        <div><dt>{t.home.journeyDistance}</dt><dd><span aria-hidden="true" use:countUp={{ value: km, format: formatKm }}>{formatKm(km)}</span><span class="sr-only">{formatKm(km)}</span></dd></div>
        <div><dt>{t.home.journeySince}</dt><dd>2020</dd></div>
        <div><dt>{t.home.journeyPlacesLabel}</dt><dd>{String(places.length).padStart(2, "0")}</dd></div>
      </dl>
      <div class="journey-globe"><JourneyGlobe focus={focusPlace} bands={t.home.journeyBands} coords={t.home.journeyCoords} /></div>
      <ol class="journey-places" aria-label={t.home.journeyPlacesLabel}>
        {#each places as place}
          {@const text = t.home.journeyPlaces[place.id]}
          <li>
            <button type="button" aria-pressed={focusPlace === place.id} onclick={() => (focusPlace = place.id)}>
              <span class="dot" class:home={place.home} aria-hidden="true"></span>
              <span class="name">{text.name}<small>{text.note}</small></span>
              <span class="coords">{formatCoordinate(place)}</span>
            </button>
          </li>
        {/each}
      </ol>
    </div>
    <p class="journey-hint">{t.home.journeyHint}</p>
  </section>

  <section class="journal" id="journal" aria-labelledby="journal-title">
    <div class="search-panel">
      <p class="eyebrow light">{t.home.searchEyebrow}</p>
      <h2 id="journal-title">{t.home.searchHeading}</h2>
      <div class="search-box">
        <label for="article-search">{t.home.searchLabel}</label>
        <div class="input-row">
          <span aria-hidden="true">⌕</span>
          <input
            id="article-search"
            bind:this={searchInput}
            type="search"
            placeholder={t.common.searchPlaceholder}
            bind:value={query}
            oninput={queueSearch}
            autocomplete="off"
            aria-keyshortcuts="Meta+K Control+K"
          />
          <kbd>⌘ K</kbd>
        </div>
      </div>

      <div class="search-results" aria-live="polite" aria-busy={searching}>
        {#if searching}
          <p class="search-status">{t.common.searching}</p>
        {:else if query.trim() && results.length}
          <ul>
            {#each results as result}
              <li>
                <a href={result.url}>
                  <span>{result.title}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            {/each}
          </ul>
        {:else if query.trim()}
          <p class="search-status">{t.home.noResults(query)}</p>
        {/if}
      </div>
    </div>

    <div class="posts-panel">
      <div class="section-heading">
        <p class="eyebrow">{t.home.latestEyebrow(Math.min(feed.length, 3))}</p>
        <a href={i18n.path("/journal/")}>{t.common.allNotes} <span aria-hidden="true">↗</span></a>
      </div>

      <ol class="post-list">
        {#each feed.slice(0, 3) as post, index}
          <li>
            <a href={post.url} target={post.kind === "bluesky" ? "_blank" : undefined} rel={post.kind === "bluesky" ? "noreferrer" : undefined}>
              <span class="post-number">{String(feed.length - index).padStart(2, "0")}</span>
              <span class="post-copy">
                <span class="post-meta"><time datetime={post.date}>{post.displayDate}</time> · {#if post.kind === "bluesky"}<BlueskyMark size={13} /> Bluesky{:else}{post.tags[0]}{/if}</span>
                {#if post.kind === "bluesky"}
                  <span class="post-title social-post">{post.text}</span>
                  <span class="post-summary">@nkostic.bsky.social</span>
                {:else}
                  <span class="post-title">{post.title}</span>
                  <span class="post-summary">{post.summary}</span>
                {/if}
              </span>
              <span class="post-arrow" aria-hidden="true">↗</span>
            </a>
          </li>
        {/each}
      </ol>
    </div>
  </section>

  <section class="outside" aria-labelledby="outside-title">
    <div class="outside-head">
      <p class="eyebrow">{t.home.outsideLabel(outside.length)}</p>
      <h2 id="outside-title"><RevealText text={t.home.outsideHeading1} /> <span class="serif-accent"><RevealText text={t.home.outsideHeading2} start={2} /></span></h2>
    </div>
    <ul class="outside-grid" use:galleryImages>
      {#each outside as item, index}
        {@const text = t.home.outsidePhotos[index]}
        <li>
          <a href={photo(item.file, 1200, "webp")} data-full={photo(item.file, 1200, "webp")} aria-label={t.gallery.openImage(text.alt)}>
            <picture>
              <source type="image/avif" srcset="{photo(item.file, 640, "avif")} 640w, {photo(item.file, 1200, "avif")} 1200w" sizes="(max-width: 680px) 50vw, 33vw" />
              <source type="image/webp" srcset="{photo(item.file, 640, "webp")} 640w, {photo(item.file, 1200, "webp")} 1200w" sizes="(max-width: 680px) 50vw, 33vw" />
              <img src={photo(item.file, 1200, "jpg")} data-thumb={photo(item.file, 640, "webp")} alt={text.alt} data-caption={`${text.place}. ${text.alt}`} width={item.width} height={item.height} loading="lazy" decoding="async" />
            </picture>
          </a>
          <p>{text.place}</p>
        </li>
      {/each}
    </ul>
  </section>
</main>

<footer>
  <p>{t.home.elsewhere}</p>
  <nav aria-label={t.home.socialAria}>
    <a href="https://bsky.app/profile/nkostic.bsky.social" rel="me">Bluesky <span aria-hidden="true">↗</span></a>
    <a href="https://x.com/Nesha8x8" rel="me">X <span aria-hidden="true">↗</span></a>
    <a href="https://github.com/nkostic" rel="me">GitHub <span aria-hidden="true">↗</span></a>
    <a href="https://www.linkedin.com/in/nenadkostic/" rel="me">LinkedIn <span aria-hidden="true">↗</span></a>
    <a href="https://www.instagram.com/bitjoggler/" rel="me">Instagram <span aria-hidden="true">↗</span></a>
    <a href="https://www.strava.com/athletes/80778536" rel="me">Strava <span aria-hidden="true">↗</span></a>
  </nav>
  <p class="copyright">© {new Date().getFullYear()} NK</p>
</footer>

<style>
  :global(*) { box-sizing: border-box; }
  :global(html) { scroll-behavior: smooth; }
  :global(body) {
    margin: 0;
    background: var(--paper);
    color: var(--ink);
    font-family: Inter, "Helvetica Neue", Helvetica, Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  :global(a) { color: inherit; }
  :global(::selection) { background: var(--ink); color: var(--on-ink); }

  .site-header {
    min-height: 84px;
    padding: 0 48px;
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    border-bottom: 2px solid var(--ink);
    text-transform: uppercase;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: .12em;
  }
  .site-header p { margin: 0; }
  .mark {
    width: 42px;
    height: 42px;
    border: 2px solid;
    border-radius: 50%;
    display: grid;
    place-items: center;
    text-decoration: none;
    letter-spacing: -.05em;
  }
  .header-links { justify-self: end; display: flex; gap: 18px; }
  .header-links a { text-decoration: none; }
  .header-links span { margin-left: 5px; }

  main { padding: 0; }
  .about-row, .journal, .outside { margin: 16px 48px 0; }
  .eyebrow {
    margin: 0;
    text-transform: uppercase;
    font-size: 11px;
    line-height: 1.2;
    font-weight: 750;
    letter-spacing: .16em;
  }
  .eyebrow.light { color: var(--on-panel-muted); }

  /* The header sits over the hero photo. */
  .site-header.over-photo { position: absolute; top: 0; left: 0; right: 0; z-index: 3; border-bottom: 0; color: #fbfbf6; }
  .site-header.over-photo :global(.switcher a) { color: rgba(251, 251, 246, .72); }
  .site-header.over-photo :global(.switcher a:hover) { color: #fbfbf6; }

  /* Cinematic hero: a full-screen photo, the headline over it, a caption and a scroll cue. */
  .cinema { --p: 0; position: relative; height: 100vh; height: 100svh; min-height: 560px; max-height: 1200px; overflow: hidden; background: #030405; color: #fbfbf6; }
  .cinema-photo { position: absolute; inset: 0; animation: cinema-in 2.6s cubic-bezier(.2, .7, .2, 1) both; }
  .cinema-photo img { width: 100%; height: 100%; display: block; object-fit: cover; object-position: 62% 60%; transform: translate3d(0, calc(var(--p) * 20%), 0) scale(calc(1.04 + var(--p) * .08)); will-change: transform; }
  /* Scrims keep the white text readable on any photo: the header band at the top, and the lower part where
     the headline sits. Measured against the brightest pixel under each line of text (4.5:1 or better). */
  .cinema-shade { position: absolute; inset: 0; background:
    linear-gradient(180deg, rgba(3, 4, 5, .78) 0, rgba(3, 4, 5, .55) 64px, rgba(3, 4, 5, .2) 120px, rgba(3, 4, 5, 0) 170px),
    linear-gradient(180deg, rgba(3, 4, 5, 0) 30%, rgba(3, 4, 5, .62) 50%, rgba(3, 4, 5, .86) 70%, rgba(3, 4, 5, .9) 100%),
    linear-gradient(90deg, rgba(3, 4, 5, .55) 0%, rgba(3, 4, 5, 0) 62%); }
  .hero-copy .eyebrow, .hero-note, .site-header.over-photo, .cinema-caption, .scroll-cue { text-shadow: 0 1px 14px rgba(3, 4, 5, .7), 0 0 2px rgba(3, 4, 5, .6); }
  .hero-copy { position: absolute; left: 48px; right: 48px; bottom: clamp(64px, 10vh, 112px); z-index: 2; opacity: calc(1 - var(--p) * 1.5); transform: translate3d(0, calc(var(--p) * -48px), 0); }
  h1 {
    margin: 22px 0 26px;
    font-size: clamp(72px, 9vw, 150px);
    line-height: .79;
    letter-spacing: -.085em;
    text-transform: uppercase;
    font-weight: 800;
    text-shadow: 0 2px 40px rgba(3, 4, 5, .35);
  }
  h1 .serif-accent { font-size: 1.08em; line-height: .8; }
  .hero-note { max-width: 460px; margin: 0; color: rgba(251, 251, 246, .88); font-size: clamp(17px, 1.4vw, 22px); line-height: 1.3; letter-spacing: -.02em; }
  .cinema-caption { position: absolute; right: 48px; bottom: 30px; z-index: 2; margin: 0; color: rgba(251, 251, 246, .72); font: 500 10px/1.2 ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: .16em; text-transform: uppercase; }
  .cinema-caption .tall { display: none; }
  .scroll-cue { position: absolute; left: 50%; bottom: 18px; z-index: 2; display: grid; justify-items: center; gap: 10px; transform: translateX(-50%); color: rgba(251, 251, 246, .72); font-size: 10px; font-weight: 700; letter-spacing: .22em; text-transform: uppercase; text-decoration: none; }
  .scroll-cue i { width: 1px; height: 34px; background: linear-gradient(#fbfbf6, transparent); transform-origin: top; animation: drip 2.2s ease-in-out infinite; }
  @keyframes cinema-in { from { opacity: 0; transform: scale(1.08); } }
  @keyframes drip { 0% { transform: scaleY(0); } 50% { transform: scaleY(1); } 100% { transform: scaleY(1); opacity: 0; } }
  @media (max-aspect-ratio: 4/5) {
    .cinema-caption .wide { display: none; }
    .cinema-caption .tall { display: inline; }
    .cinema-photo img { object-position: 50% 40%; }
  }

  /* About: a statement beside the character portrait. */
  .about-row { display: grid; grid-template-columns: 1.18fr .82fr; gap: 16px; }
  .statement { padding: 40px 28px 32px 0; display: flex; flex-direction: column; justify-content: space-between; gap: 40px; }
  .intro { margin: 0; max-width: 820px; font-size: clamp(28px, 3.1vw, 50px); line-height: 1.04; letter-spacing: -.045em; }
  .profile-detail { margin: 0; color: var(--muted); font-size: 13px; line-height: 1.45; }
  .profile-detail a { text-underline-offset: 3px; }
  .profile { padding: 18px; background: var(--panel); }
  .profile :global(.profile-photo) { width: 100%; height: 100%; min-height: 480px; }

  /* Journey: stats, the globe and the list of places that steers it. */
  .journey { margin: 16px 48px 0; padding: 88px 0 40px; }
  .journey-head { display: grid; grid-template-columns: 1.18fr .82fr; gap: 16px 32px; align-items: end; margin-bottom: 24px; }
  .journey-head .eyebrow { grid-column: 1 / -1; margin-bottom: 18px; }
  .journey-head h2 { margin: 0; font-size: clamp(44px, 5.4vw, 92px); line-height: .9; letter-spacing: -.06em; text-transform: uppercase; }
  .journey-head h2 .serif-accent { font-size: 1.06em; }
  .journey-intro { margin: 0; max-width: 440px; color: var(--muted); font-size: 15px; line-height: 1.5; }
  .journey-body { display: grid; grid-template-columns: minmax(180px, .7fr) minmax(320px, 1.5fr) minmax(240px, .9fr); gap: 24px; align-items: center; }
  .journey-globe { min-width: 0; }
  .journey-stats { margin: 0; display: grid; gap: 0; }
  .journey-stats div { display: flex; flex-direction: column-reverse; gap: 6px; padding: 18px 0; border-top: 1px solid var(--line); }
  .journey-stats dd { margin: 0; font-size: clamp(40px, 4.2vw, 68px); font-weight: 800; line-height: .95; letter-spacing: -.05em; font-variant-numeric: tabular-nums; }
  .journey-stats dt, .journey-places .coords, .journey-hint { color: var(--muted); font: 500 10px/1.3 ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: .14em; text-transform: uppercase; }
  .journey-places { margin: 0; padding: 0; list-style: none; }
  .journey-places li { border-top: 1px solid var(--line); }
  .journey-places li:last-child { border-bottom: 1px solid var(--line); }
  .journey-places button { width: 100%; min-height: 44px; padding: 10px 0; display: grid; grid-template-columns: 14px 1fr auto; gap: 10px; align-items: center; border: 0; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; }
  .journey-places .name { display: flex; flex-direction: column; gap: 2px; font-size: 15px; font-weight: 700; letter-spacing: -.02em; }
  .journey-places small { color: var(--muted); font-size: 11px; font-weight: 400; letter-spacing: 0; }
  .journey-places .dot { width: 8px; height: 8px; border-radius: 50%; background: #4f6bff; transition: transform .25s ease; }
  .journey-places .dot.home { background: transparent; border: 2px solid currentColor; }
  .journey-places button:hover .name, .journey-places button[aria-pressed="true"] .name { color: #6f86ff; }
  .journey-places button[aria-pressed="true"] .dot { transform: scale(1.6); }
  .journey-hint { margin: 18px 0 0; text-align: center; }

  /* Outside: six photos, opening in the image viewer. */
  .outside { padding: 72px 0 24px; }
  .outside-head { display: grid; grid-template-columns: 1.18fr .82fr; gap: 16px; align-items: end; margin-bottom: 28px; }
  .outside-head h2 { margin: 0; grid-column: 1; font-size: clamp(44px, 5.4vw, 92px); line-height: .9; letter-spacing: -.06em; text-transform: uppercase; }
  .outside-head h2 .serif-accent { font-size: 1.06em; }
  .outside-head .eyebrow { grid-column: 1 / -1; margin-bottom: 18px; }
  .outside-grid { margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
  .outside-grid a { display: block; overflow: hidden; aspect-ratio: 4 / 5; background: var(--surface-alt); }
  .outside-grid img { width: 100%; height: 100%; display: block; object-fit: cover; transition: transform .8s cubic-bezier(.2, .7, .2, 1), filter .4s ease; }
  .outside-grid a:hover img, .outside-grid a:focus-visible img { transform: scale(1.04); }
  .outside-grid p { margin: 10px 0 0; color: var(--muted); font: 500 10px/1.3 ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: .14em; text-transform: uppercase; }

  .journal { margin-top: 16px; align-items: stretch; }
  .search-panel { min-height: 460px; padding: 36px; background: var(--panel); color: var(--on-panel); }
  .search-panel h2 { margin: 70px 0 30px; font-size: clamp(42px, 4.5vw, 72px); line-height: .95; letter-spacing: -.06em; }
  .search-box label { display: block; margin-bottom: 10px; font-size: 12px; text-transform: uppercase; letter-spacing: .12em; color: var(--on-panel-muted); }
  .input-row { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 14px; border-bottom: 2px solid var(--on-panel); }
  .input-row > span { font-size: 30px; transform: translateY(-2px); }
  input {
    width: 100%;
    padding: 15px 0 17px;
    border: 0;
    background: transparent;
    color: var(--on-panel);
    font: inherit;
    font-size: clamp(18px, 2vw, 28px);
  }
  input::placeholder { color: var(--on-panel-placeholder); opacity: 1; }
  kbd { border: 1px solid var(--on-panel-line-2); border-radius: 3px; padding: 5px 7px; color: var(--on-panel-muted); font-family: inherit; font-size: 10px; }
  .search-results { margin-top: 14px; min-height: 88px; }
  .search-results ul { list-style: none; padding: 0; margin: 0; }
  .search-results li + li { border-top: 1px solid var(--on-panel-line); }
  .search-results a { padding: 10px 0; display: flex; justify-content: space-between; text-decoration: none; }
  .search-results a:hover span:first-child { text-decoration: underline; text-underline-offset: 4px; }
  .search-status { color: var(--on-panel-muted); font-size: 13px; }

  .posts-panel { border: 2px solid var(--ink); }
  .section-heading { min-height: 84px; padding: 22px 24px; display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid; }
  .section-heading a { font-size: 12px; text-transform: uppercase; letter-spacing: .1em; text-decoration: none; }
  .post-list { list-style: none; margin: 0; padding: 0; }
  .post-list li + li { border-top: 2px solid; }
  .post-list a { min-height: 124px; display: grid; grid-template-columns: 42px 1fr auto; gap: 16px; padding: 20px 24px; text-decoration: none; transition: background .16s, color .16s; }
  .post-list a:hover { background: var(--ink); color: var(--on-ink); }
  .post-number, .post-meta { font-size: 10px; text-transform: uppercase; letter-spacing: .12em; }
  .post-meta { display: flex; align-items: center; gap: 6px; }
  .post-copy { display: flex; flex-direction: column; }
  .post-title { margin: 8px 0 5px; font-size: clamp(19px, 1.7vw, 27px); line-height: 1; letter-spacing: -.04em; font-weight: 700; }
  .post-title.social-post { font-size: clamp(18px, 1.55vw, 24px); line-height: 1.08; }
  .post-summary { color: var(--muted); font-size: 12px; line-height: 1.35; }
  .post-list a:hover .post-summary { color: var(--on-ink-muted); }
  .post-arrow { align-self: center; font-size: 22px; }

  footer { margin: 16px 48px 0; min-height: 104px; border-top: 2px solid; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 24px; text-transform: uppercase; font-size: 11px; letter-spacing: .12em; font-weight: 700; }
  footer nav { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
  footer nav a { min-height: 44px; border: 1.5px solid; border-radius: 999px; padding: 10px 14px; display: inline-flex; align-items: center; text-decoration: none; }
  footer nav a:hover { background: var(--ink); color: var(--on-ink); }
  .copyright { justify-self: end; }

  @media (max-width: 1100px) {
    .about-row, .journal { grid-template-columns: 1fr; }
    .journey-body { grid-template-columns: 1fr; }
    .journey-globe { order: -1; width: min(100%, 620px); margin: 0 auto; }
    .journey-stats { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
    .journey-places { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 24px; }
    .journey-places li:last-child { border-bottom: 0; }
    .profile :global(.profile-photo) { min-height: 0; height: 520px; }
  }
  @media (max-width: 680px) {
    .site-header { min-height: 72px; padding: 0 18px; grid-template-columns: 1fr 1fr; }
    .site-header p { display: none; }
    .about-row, .journal, .outside, .journey { margin: 8px 18px 0; }
    .journey { padding-top: 56px; }
    .journey-head { grid-template-columns: 1fr; }
    .journey-stats dd { font-size: clamp(28px, 9vw, 40px); }
    .journey-places { grid-template-columns: 1fr; }
    .about-row, .journal { gap: 8px; }
    .hero-copy { left: 18px; right: 18px; bottom: 76px; }
    h1 { font-size: clamp(40px, 14.5vw, 92px); }
    .cinema-caption { right: auto; left: 18px; bottom: 26px; }
    .scroll-cue { display: none; }
    .statement { padding: 36px 0 28px; gap: 28px; }
    .profile { padding: 12px; }
    .profile :global(.profile-photo) { height: 420px; }
    .outside { padding-top: 56px; }
    .outside-head { grid-template-columns: 1fr; }
    .outside-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
    .search-panel { min-height: 410px; padding: 28px 20px; }
    .search-panel h2 { margin-top: 55px; }
    .post-list a { padding: 18px 16px; grid-template-columns: 28px 1fr auto; gap: 8px; }
    footer { margin: 8px 18px 0; padding: 28px 0; grid-template-columns: 1fr; text-align: center; }
    .copyright { justify-self: center; }
  }
  @media (max-width: 420px) {
    .header-links { gap: 10px; }
    .header-links span { display: none; }
    .header-links :global(.controls) { gap: 6px; }
  }
  @media (prefers-reduced-motion: reduce) {
    :global(html) { scroll-behavior: auto; }
    .cinema-photo, .scroll-cue i { animation: none; }
    .outside-grid img { transition: none; }
  }
</style>
