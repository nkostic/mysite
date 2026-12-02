<script lang="ts">
  // An original cover for "The Questrade way": a long, quiet stretch as a customer, then a lift to day one on
  // the team. One hairline curve, one green point, set in the site's own type. Decorative only (hidden from
  // assistive tech; the article text says the same thing). Follows the light and dark theme.
  let {
    lead = "A long-time customer.",
    accent = "Day one",
    rest = "on the team.",
    role = "Principal Engineer",
    from = "Customer",
    to = "2026"
  }: { lead?: string; accent?: string; rest?: string; role?: string; from?: string; to?: string } = $props();

  const x0 = 10, x1 = 150, base = 72, top = 40, ticks = 8;
  let curve = `M${x0} ${base}`;
  for (let i = 1; i <= 80; i++) {
    const t = i / 80;
    curve += ` L${(x0 + t * (x1 - x0)).toFixed(2)} ${(base - (base - top) * (6 ** t - 1) / 5).toFixed(2)}`;
  }
</script>

<figure class="cover" aria-hidden="true">
  <svg viewBox="0 0 160 90">
    <line class="base" x1={x0} x2={x1} y1={base} y2={base} />
    {#each Array.from({ length: ticks }) as _, i}
      <line class="tick" x1={x0 + i * (x1 - x0) / (ticks - 1)} x2={x0 + i * (x1 - x0) / (ticks - 1)} y1={base} y2={base + 1.6} />
    {/each}
    <path class="curve" pathLength="1" d={curve} />
    <circle class="halo" cx={x1} cy={top} r="3.6" />
    <circle class="end" cx={x1} cy={top} r="1.6" />
    <text class="label" x={x1 - 5} y={top + 1} text-anchor="end">{role}</text>
    <text class="label" x={x0} y="80.5">{from}</text>
    <text class="label now" x={x1} y="80.5" text-anchor="end">{to}</text>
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
  .base { stroke: var(--line-strong); stroke-width: .35; }
  .tick { stroke: var(--line-strong); stroke-width: .35; }
  .curve { fill: none; stroke: var(--ink); stroke-width: .7; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw 2.6s cubic-bezier(.5, 0, .2, 1) .25s forwards; }
  .end { fill: var(--go); opacity: 0; animation: show .4s ease 2.75s forwards; }
  .halo { fill: var(--go); opacity: 0; transform-box: fill-box; transform-origin: center; animation: halo 2.4s ease-out 3.1s infinite; }
  .label { font: 500 2.7px "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: .12em; text-transform: uppercase; fill: var(--muted); }
  .label.now { fill: var(--ink); }
  @keyframes draw { to { stroke-dashoffset: 0; } }
  @keyframes show { to { opacity: 1; } }
  @keyframes halo { 0% { opacity: .35; transform: scale(.4); } 100% { opacity: 0; transform: scale(1.7); } }
  @media (prefers-reduced-motion: reduce) {
    .curve { animation: none; stroke-dashoffset: 0; }
    .end { animation: none; opacity: 1; }
    .halo { animation: none; }
  }
  @media (max-width: 520px) { .label { font-size: 3.4px; } }
</style>
