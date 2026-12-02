<script lang="ts">
  import { onMount } from "svelte";
  import type { Agent } from "@atproto/api";
  import type { BrowserOAuthClient, OAuthSession } from "@atproto/oauth-client-browser";
  import AtprotoComposer from "$lib/AtprotoComposer.svelte";
  import BlueskyMark from "$lib/BlueskyMark.svelte";
  import ImageWithLoader from "$lib/ImageWithLoader.svelte";
  import { galleryImages } from "$lib/gallery.svelte";
  import { i18n } from "$lib/i18n/state.svelte";
  import ThemeToggle from "$lib/ThemeToggle.svelte";
  import LikesPopover from "$lib/LikesPopover.svelte";
  import { fetchBlueskyThread, type BlueskyPost, type BlueskyReply } from "$lib/bluesky";

  let post: BlueskyPost | undefined;
  let replies: BlueskyReply[] = [];
  let loadError = "";
  let oauthClient: BrowserOAuthClient | undefined;
  let oauthSession: OAuthSession | undefined;
  let agent: Agent | undefined;
  let signedInHandle = "";
  let authError = "";
  let oauthReady = false;
  let oauthLoading = false;
  let replyOpen = false;
  let publishing = false;
  let published = false;

  const POST_URI_KEY = "nk-bluesky-reply-uri";

  function hasOAuthCallback() {
    const search = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    return [search, hash].some((params) => params.has("state") && (params.has("code") || params.has("error")));
  }

  function buildLocalClientId() {
    const hostname = window.location.hostname === "localhost" ? "127.0.0.1" : window.location.hostname;
    const address = hostname === "::1" ? `[${hostname}]` : hostname;
    const port = window.location.port ? `:${window.location.port}` : "";
    const callbackUrl = `http://${address}${port}/bluesky/post/`;
    return `http://localhost?redirect_uri=${encodeURIComponent(callbackUrl)}`;
  }

  async function loadThread(uri: string) {
    const thread = await fetchBlueskyThread(uri);
    post = thread.post;
    replies = thread.replies;
  }

  async function initializeBlueskyLogin() {
    if (oauthReady || oauthLoading) return;
    oauthLoading = true;
    const [{ Agent }, { BrowserOAuthClient }] = await Promise.all([
      import("@atproto/api"),
      import("@atproto/oauth-client-browser"),
    ]);
    const isLocal = ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);
    const clientId = isLocal
      ? buildLocalClientId()
      : "https://nenadkostic.com/oauth-client-metadata.json";

    try {
      oauthClient = await BrowserOAuthClient.load({ clientId, handleResolver: "https://bsky.social/" });
      const result = await oauthClient.init();
      oauthReady = true;
      oauthSession = result?.session;
      if (!oauthSession) return;

      agent = new Agent(oauthSession);
      try {
        const response = await fetch(`https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=${encodeURIComponent(oauthSession.did)}`);
        const profile = response.ok ? await response.json() as { handle?: string } : undefined;
        signedInHandle = profile?.handle ?? oauthSession.did;
      } catch {
        signedInHandle = oauthSession.did;
      }

      const storedUri = sessionStorage.getItem(POST_URI_KEY);
      if (storedUri && !new URLSearchParams(window.location.search).has("uri")) {
        history.replaceState({}, "", `/bluesky/post/?uri=${encodeURIComponent(storedUri)}`);
      }
    } finally {
      oauthLoading = false;
    }
  }

  async function openReplyBox() {
    if (oauthReady || oauthLoading) return;
    authError = "";
    try {
      await initializeBlueskyLogin();
    } catch (error) {
      authError = error instanceof Error ? error.message : "Bluesky sign in is temporarily unavailable.";
    }
  }

  async function signIn(handle: string) {
    authError = "";
    if (!handle || !oauthClient || !post) return;
    sessionStorage.setItem(POST_URI_KEY, post.id);
    try {
      await oauthClient.signInRedirect(handle, {
        scope: "atproto repo:app.bsky.feed.post?action=create",
      });
    } catch (error) {
      authError = error instanceof Error ? error.message : "Bluesky sign in did not finish.";
    }
  }

  async function signOut() {
    await oauthSession?.signOut();
    oauthSession = undefined;
    agent = undefined;
    signedInHandle = "";
  }

  async function publishReply(text: string) {
    if (!text || !agent || !post) return;
    publishing = true;
    published = false;
    authError = "";
    try {
      await agent.post({
        text,
        reply: {
          root: { uri: post.id, cid: post.cid },
          parent: { uri: post.id, cid: post.cid },
        },
      });
      published = true;
      await loadThread(post.id);
      return true;
    } catch (error) {
      authError = error instanceof Error ? error.message : "Your reply could not be published.";
      return false;
    } finally {
      publishing = false;
    }
  }

  onMount(async () => {
    const uri = new URLSearchParams(window.location.search).get("uri") ?? sessionStorage.getItem(POST_URI_KEY);
    if (!uri) {
      loadError = "This Bluesky post link is missing its post ID.";
      return;
    }

    try {
      await loadThread(uri);
      if (hasOAuthCallback()) {
        replyOpen = true;
        try {
          await initializeBlueskyLogin();
        } catch (error) {
          authError = error instanceof Error ? error.message : "Bluesky sign in is temporarily unavailable.";
        }
      }
    } catch (error) {
      loadError = error instanceof Error ? error.message : "This Bluesky post is temporarily unavailable.";
    }
  });
  let galleryList: HTMLUListElement | undefined;
</script>

<svelte:head>
  <title>Bluesky post | Nenad Kostic</title>
  <meta name="description" content="A Bluesky post by Nenad Kostic, presented on his personal site." />
</svelte:head>

<header class="site-header">
  <a class="mark" href="/" aria-label="NK, Nenad Kostic home">NK</a>
  <p>Bluesky post</p>
  <div class="header-end"><ThemeToggle /><a class="back" href="/bluesky/"><span aria-hidden="true">←</span> All posts</a></div>
</header>

<main id="main-content" tabindex="-1">
  {#if loadError}
    <div class="status" role="alert">
      <p>{loadError}</p>
      <a href="/bluesky/">Return to Bluesky posts</a>
    </div>
  {:else if !post}
    <p class="status" aria-live="polite">Loading post...</p>
  {:else}
    <article>
      <h1 class="sr-only">Bluesky post by {post.author.displayName}</h1>
      <header class="post-header">
        <p class="meta"><BlueskyMark size={15} /> <time datetime={post.date}>{post.displayDate}</time></p>
        <p class="text">{post.text}</p>
      </header>

      {#if post.images.length === 1}
        {@const image = post.images[0]}
        <figure class="photo-single" use:galleryImages style:--ratio={image.width && image.height ? image.width / image.height : 4 / 3}>
          <ImageWithLoader fill src={image.fullsize} alt={image.alt || `Photo shared by ${post.author.displayName}`} caption={image.alt} eager />
        </figure>
      {:else if post.images.length}
        {@const total = post.images.length}
        {@const cells = total >= 5 ? total + 3 : total}
        {@const spanWide = total >= 5 && cells % 4 ? 5 - (cells % 4) : 1}
        {@const spanNarrow = total >= 5 && cells % 3 ? 4 - (cells % 3) : 1}
        <section class="photos" aria-label={i18n.t.gallery.photos(total)}>
          <ul class="gallery" class:many={total >= 5} class:three={total === 3} bind:this={galleryList} use:galleryImages>
            {#each post.images as image, index}
              <!-- the last photo stretches across any empty cells left on the final row -->
              <li class:feature={total >= 5 && index === 0} class:last={index === total - 1} style:--i={index} style:--span-wide={spanWide} style:--span-narrow={spanNarrow}>
                <ImageWithLoader
                  fill
                  src={image.thumb || image.fullsize}
                  href={image.fullsize}
                  alt={image.alt || `Photo ${index + 1} of ${total} shared by ${post.author.displayName}`}
                  label={i18n.t.gallery.openImageAt(index + 1, total, image.alt)}
                  caption={image.alt}
                  eager={index < 4}
                />
                <span class="tile-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              </li>
            {/each}
          </ul>
          <div class="photos-bar">
            <span>{i18n.t.gallery.photos(total)}</span>
            <button type="button" onclick={() => galleryList?.querySelector<HTMLElement>("a[data-full]")?.click()}>{i18n.t.gallery.viewAll} <span aria-hidden="true">↗</span></button>
          </div>
        </section>
      {/if}

      {#if post.video}
        <div class="video-wrap">
          <video controls playsinline poster={post.video.thumbnail} aria-label={post.video.alt || "Video attached to this Bluesky post"}>
            <source src={post.video.playlist} type="application/vnd.apple.mpegurl" />
          </video>
          <p>If the video does not play in your browser, use the original post link below.</p>
        </div>
      {/if}

      {#if post.external}
        <a class="external-card" href={post.external.uri} target="_blank" rel="noreferrer">
          {#if post.external.thumb}<img src={post.external.thumb} alt="" />{/if}
          <span>
            <strong>{post.external.title}</strong>
            {#if post.external.description}<small>{post.external.description}</small>{/if}
            <small>{new URL(post.external.uri).hostname}</small>
          </span>
        </a>
      {/if}

      {#if post.counts.replies || post.counts.likes || post.counts.reposts || post.counts.quotes}
        <ul class="engagement" aria-label="Post engagement">
          {#if post.counts.replies}<li>{post.counts.replies} {post.counts.replies === 1 ? "reply" : "replies"}</li>{/if}
          {#if post.counts.likes}<li><LikesPopover uri={post.id} count={post.counts.likes} /></li>{/if}
          {#if post.counts.reposts}<li>{post.counts.reposts} {post.counts.reposts === 1 ? "repost" : "reposts"}</li>{/if}
          {#if post.counts.quotes}<li>{post.counts.quotes} {post.counts.quotes === 1 ? "quote" : "quotes"}</li>{/if}
        </ul>
      {/if}

      <AtprotoComposer
        bind:open={replyOpen}
        ready={oauthReady}
        loading={oauthLoading}
        signedInHandle={agent ? signedInHandle : ""}
        error={authError}
        {publishing}
        {published}
        summary="Reply to this post"
        heading="Join the conversation"
        signedOutCopy="Sign in with your Bluesky handle to publish a reply. Your password stays with your provider."
        textLabel="Your reply"
        submitLabel="Publish to Bluesky"
        successMessage="Reply published."
        idPrefix="bluesky-reply"
        onopen={() => openReplyBox()}
        onsignin={signIn}
        onsignout={signOut}
        onpublish={publishReply}
      />

      {#if replies.length}
        <section class="conversation" aria-labelledby="conversation-title">
        <div class="conversation-heading">
          <p class="meta">Conversation</p>
          <h2 id="conversation-title">{post.counts.replies === 1 ? "1 reply" : `${post.counts.replies} replies`}</h2>
        </div>

        <ol class="replies">
            {#each replies as reply}
              <li style={`--reply-depth: ${Math.min(reply.depth, 3)}`}>
                <article class="reply">
                  <header>
                    {#if reply.author.avatar}<img src={reply.author.avatar} alt="" width="40" height="40" />{/if}
                    <span><strong>{reply.author.displayName}</strong><small>@{reply.author.handle} · {reply.displayDate}</small></span>
                  </header>
                  <p>{reply.text}</p>
                  {#if reply.images.length}
                    <div class="reply-images" use:galleryImages>
                      {#each reply.images as image}<img src={image.thumb} data-full={image.fullsize} data-caption={image.alt} alt={image.alt || `Image posted by ${reply.author.displayName}`} width="220" height="160" loading="lazy" />{/each}
                    </div>
                  {/if}
                  <div class="reply-counts" aria-label="Reply engagement">
                    <span>{reply.counts.likes} likes</span>
                    <span>{reply.counts.replies} replies</span>
                    <span>{reply.counts.reposts} reposts</span>
                  </div>
                </article>
              </li>
            {/each}
        </ol>
        </section>
      {/if}

      <footer>
        <a href={post.url} target="_blank" rel="noreferrer">View original on Bluesky <span aria-hidden="true">↗</span></a>
      </footer>
    </article>
  {/if}
</main>

<style>
  :global(*) { box-sizing: border-box; }
  :global(body) { margin: 0; background: var(--paper); color: var(--ink); font-family: Inter, "Helvetica Neue", Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; }
  :global(a) { color: inherit; }
  :global(::selection) { background: #1185fe; color: #fff; }
  .site-header { min-height: 84px; padding: 0 48px; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; border-bottom: 2px solid; text-transform: uppercase; font-size: 11px; font-weight: 700; letter-spacing: .12em; }
  .site-header p { margin: 0; }
  .header-end { justify-self: end; display: flex; align-items: center; gap: 24px; }
  .mark { width: 42px; height: 42px; border: 2px solid; border-radius: 50%; display: grid; place-items: center; text-decoration: none; letter-spacing: -.05em; }
  .back { text-decoration: none; }
  main { width: min(1120px, calc(100% - 96px)); margin: 0 auto; padding: 72px 0 96px; }
  article { border: 2px solid; background: var(--surface); }
  .post-header { padding: clamp(28px, 6vw, 72px); }
  .meta { margin: 0 0 34px; display: flex; align-items: center; gap: 8px; text-transform: uppercase; font-size: 10px; font-weight: 750; letter-spacing: .14em; }
  .text { max-width: 960px; margin: 0; white-space: pre-wrap; font-size: clamp(32px, 5vw, 68px); line-height: 1.03; letter-spacing: -.05em; font-weight: 700; }
  /* One photo: shown whole at its own shape, never taller than most of the screen. */
  .photo-single { margin: 0; padding: clamp(12px, 2vw, 20px); border-top: 2px solid; background: var(--surface-alt); }
  .photo-single :global(.media) { width: min(100%, calc(min(78vh, 900px) * var(--ratio))); aspect-ratio: var(--ratio); margin: 0 auto; }
  .photo-single :global(img) { object-fit: contain; max-height: none; }

  /* Several photos: a compact grid of thumbnails; the viewer shows them full size. */
  .photos { border-top: 2px solid; background: var(--surface-alt); }
  .gallery { --cols: 2; margin: 0; padding: clamp(12px, 2vw, 20px); list-style: none; display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); gap: 6px; }
  .gallery li { position: relative; min-width: 0; aspect-ratio: 4 / 3; overflow: hidden; background: var(--chip); animation: tile-in .6s cubic-bezier(.2, .7, .2, 1) both; animation-delay: calc(var(--i) * 45ms); }
  .gallery.many { --cols: 4; }
  .gallery.many li { aspect-ratio: 1; }
  .gallery.three { --cols: 3; }
  .gallery li.feature { grid-column: span 2; grid-row: span 2; }
  .gallery.many li.last { grid-column: span var(--span-wide); aspect-ratio: var(--span-wide) / 1; }
  .gallery :global(img) { max-height: none; transition: opacity .22s ease, transform .6s cubic-bezier(.2, .7, .2, 1), filter .3s ease; }
  .gallery li:hover :global(img) { transform: scale(1.045); }
  .gallery li:has(:global(a:focus-visible)) :global(img) { transform: scale(1.045); }
  .gallery :global(a:focus-visible) { outline: 3px solid var(--accent) !important; outline-offset: -3px !important; }
  .tile-index { position: absolute; left: 8px; bottom: 8px; padding: 3px 6px; background: rgba(3, 4, 5, .62); color: #fbfbf6; font-size: 9px; font-weight: 750; letter-spacing: .14em; pointer-events: none; opacity: 0; transform: translateY(4px); transition: opacity .2s ease, transform .2s ease; }
  .gallery li:hover .tile-index, .gallery li:has(:global(a:focus-visible)) .tile-index { opacity: 1; transform: none; }
  .photos-bar { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 0 clamp(12px, 2vw, 20px) clamp(12px, 2vw, 18px); font-size: 10px; font-weight: 750; letter-spacing: .14em; text-transform: uppercase; }
  .photos-bar button { min-height: 44px; padding: 0 4px; border: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; text-transform: inherit; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
  @keyframes tile-in { from { opacity: 0; transform: translateY(10px); } }
  @media (prefers-reduced-motion: reduce) { .gallery li { animation: none; } .gallery :global(img) { transition: opacity .22s ease; } .gallery li:hover :global(img) { transform: none; } }
  @media (hover: none) { .tile-index { opacity: 1; transform: none; } }
  .external-card { margin: 0; padding: 24px; border-top: 2px solid; display: grid; grid-template-columns: minmax(120px, 240px) 1fr; gap: 24px; align-items: center; text-decoration: none; }
  .external-card:hover { background: var(--ink); color: var(--on-ink); }
  .external-card img { width: 100%; aspect-ratio: 1.91 / 1; object-fit: cover; border: 1px solid currentColor; }
  .external-card span { display: flex; flex-direction: column; gap: 9px; }
  .external-card strong { font-size: clamp(22px, 3vw, 36px); line-height: 1.05; }
  .external-card small { font-size: 12px; line-height: 1.4; }
  .video-wrap { padding: 24px; border-top: 2px solid; }
  video { width: 100%; max-height: 720px; display: block; background: #0b0b0b; }
  .video-wrap p { margin: 12px 0 0; font-size: 12px; }
  .engagement { margin: 0; padding: 15px 28px; display: flex; flex-wrap: wrap; gap: 8px 20px; border-top: 1px solid var(--line); list-style: none; color: var(--muted); font-size: 11px; }
  .conversation { border-top: 2px solid; }
  .conversation-heading { padding: 28px; display: flex; justify-content: space-between; align-items: end; gap: 24px; }
  .conversation-heading .meta { margin: 0; }
  h2 { margin: 0; font-size: clamp(28px, 4vw, 48px); line-height: 1; letter-spacing: -.05em; }
  .replies { margin: 0; padding: 0; border-top: 2px solid; list-style: none; }
  .replies > li { padding-left: calc(min(var(--reply-depth), 3) * 38px); }
  .replies > li + li { border-top: 1px solid var(--line-strong); }
  .reply { padding: 26px 28px; border: 0; border-left: calc(min(var(--reply-depth), 3) * 2px) solid var(--accent); background: transparent; }
  .reply header { display: flex; align-items: center; gap: 12px; }
  .reply header img { border-radius: 50%; object-fit: cover; }
  .reply header span { display: flex; flex-direction: column; gap: 3px; }
  .reply header strong { font-size: 14px; }
  .reply header small, .reply-counts { color: var(--muted-strong); font-size: 11px; }
  .reply > p { margin: 18px 0; max-width: 760px; white-space: pre-wrap; font-size: 18px; line-height: 1.5; }
  .reply-images { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 150px)); gap: 6px; margin: 18px 0; }
  .reply-images img { width: 100%; height: auto; aspect-ratio: 1; display: block; object-fit: cover; }
  .reply-counts { display: flex; gap: 18px; }
  footer { padding: 28px; border-top: 2px solid; }
  footer a, .status a { font-size: 10px; font-weight: 750; letter-spacing: .12em; text-transform: uppercase; text-underline-offset: 4px; }
  .status { margin: 0; padding: 36px; border: 2px solid; font-size: 18px; }
  @media (max-width: 680px) {
    .site-header { min-height: 72px; padding: 0 18px; grid-template-columns: 1fr 1fr; }
    .site-header p { display: none; }
    main { width: calc(100% - 36px); padding: 36px 0 60px; }
    .gallery.many { --cols: 3; }
    .gallery.many li.last { grid-column: span var(--span-narrow); aspect-ratio: var(--span-narrow) / 1; }
    .gallery { gap: 4px; }
    .external-card { grid-template-columns: 1fr; }
    .replies > li { padding-left: calc(min(var(--reply-depth), 3) * 14px); }
    .reply { padding: 22px 18px; }
  }
</style>
