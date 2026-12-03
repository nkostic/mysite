<script lang="ts">
  // An original cover for "SSAI in live video streaming": a live stream timeline. Game segments run along a
  // track; when the break arrives, ad segments are stitched in, one by one, and the playhead keeps moving.
  // Decorative only (hidden from assistive tech; the article explains the same thing). Follows the theme.
  let {
    lead = "Every break,",
    accent = "its own",
    rest = "audience.",
    live = "Live",
    adLabel = "Ad break"
  }: { lead?: string; accent?: string; rest?: string; live?: string; adLabel?: string } = $props();

  const x0 = 10, x1 = 150, y = 60, h = 8, gap = 1.2;
  // game, game, game, [ad, ad, ad], game, game
  const kinds = ["game", "game", "game", "ad", "ad", "ad", "game", "game"] as const;
  const width = (x1 - x0 - gap * (kinds.length - 1)) / kinds.length;
  const segments = kinds.map((kind, i) => ({ kind, x: x0 + i * (width + gap), ad: kinds.slice(0, i).filter((k) => k === "ad").length }));
  const breakStart = segments[3].x, breakEnd = segments[5].x + width;
</script>

<figure class="cover" aria-hidden="true">
  <svg viewBox="0 0 160 90">
    <text class="label live" x={x0 + 3.2} y={y - 6}>{live}</text>
    <circle class="rec" cx={x0 + 1} cy={y - 6.9} r="1" />
    <line class="bracket" x1={breakStart} x2={breakEnd} y1={y - 4} y2={y - 4} />
    <text class="label" x={(breakStart + breakEnd) / 2} y={y - 6} text-anchor="middle">{adLabel} · 0:30</text>
    {#each segments as s}
      {#if s.kind === "game"}
        <rect class="game" x={s.x} y={y} width={width} height={h} rx="1" />
      {:else}
        <rect class="slot" style:--i={s.ad} x={s.x} y={y} width={width} height={h} rx="1" />
        <rect class="ad" style:--i={s.ad} x={s.x} y={y} width={width} height={h} rx="1" />
        <text class="label ad-text" style:--i={s.ad} x={s.x + width / 2} y={y + h / 2 + .9} text-anchor="middle">{s.ad + 1}</text>
      {/if}
    {/each}
    <line class="head" x1={x0} x2={x0} y1={y - 2} y2={y + h + 2} />
  </svg>
  <p class="title">{lead}<br /><em>{accent}</em> {rest}</p>
</figure>

<style>
  .cover { --go: #0f8a54; position: relative; margin: 1.6em 0; aspect-ratio: 16 / 9; overflow: hidden; container-type: inline-size; border: 1px solid var(--line); border-radius: 10px; background: var(--surface-alt); color: var(--ink); }
  :global(html[data-theme="dark"]) .cover { --go: #2fd38a; }
  @media (prefers-color-scheme: dark) { :global(html:not([data-theme="light"])) .cover { --go: #2fd38a; } }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  .title { position: absolute; left: 6.25%; top: 8%; margin: 0; font: 400 clamp(19px, 5.4cqi, 42px)/1.02 var(--serif-display, "Instrument Serif", serif); letter-spacing: -.01em; color: var(--ink); }
  .title em { font-style: italic; color: var(--go); }
  .game { fill: var(--ink); }
  .slot { fill: none; stroke: var(--line-strong); stroke-width: .35; stroke-dasharray: 1 1; animation: hide .2s ease calc(1.3s + var(--i) * .35s) forwards; }
  .ad { fill: var(--go); transform-box: fill-box; transform-origin: left center; transform: scaleX(0); animation: stitch .5s cubic-bezier(.3, 1.2, .5, 1) calc(1s + var(--i) * .35s) forwards; }
  .label.ad-text { fill: var(--surface-alt); font-size: 3px; letter-spacing: 0; opacity: 0; animation: show .3s ease calc(1.3s + var(--i) * .35s) forwards; }
  .bracket { stroke: var(--line-strong); stroke-width: .35; }
  .head { stroke: var(--go); stroke-width: .6; animation: play 9s linear 2.4s infinite; }
  .rec { fill: #e5484d; animation: blink 1.6s ease-in-out infinite; }
  .label { font: 750 2.4px Inter, "Helvetica Neue", Helvetica, Arial, sans-serif; letter-spacing: .14em; text-transform: uppercase; fill: var(--muted); }
  .label.live { fill: var(--ink); }
  @keyframes stitch { to { transform: scaleX(1); } }
  @keyframes show { to { opacity: 1; } }
  @keyframes hide { to { opacity: 0; } }
  @keyframes play { from { transform: translateX(0); } to { transform: translateX(140px); } }
  @keyframes blink { 50% { opacity: .25; } }
  @media (prefers-reduced-motion: reduce) {
    .ad { animation: none; transform: none; }
    .label.ad-text { animation: none; opacity: 1; }
    .slot { animation: none; opacity: 0; }
    .head, .rec { animation: none; }
  }
  @media (max-width: 520px) { .label { font-size: 3px; } .label.ad-text { font-size: 3.6px; } }
</style>
