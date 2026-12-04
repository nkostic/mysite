<script lang="ts">
  // An original cover for "Mission accomplished": three platform lanes (Swift, Kotlin, TypeScript) run in
  // parallel, then merge into one line that ships. Decorative only (hidden from assistive tech; the article
  // says the same thing). Follows the light and dark theme, in the same style as the other covers.
  let {
    lead = "Three platforms.",
    accent = "One",
    rest = "team.",
    lanes = ["Swift", "Kotlin", "TypeScript"],
    end = "One platform"
  }: { lead?: string; accent?: string; rest?: string; lanes?: string[]; end?: string } = $props();

  const x0 = 10, merge = 104, x1 = 150, mid = 58;
  const ys = [46, 58, 70];
  const paths = ys.map((y) => `M${x0} ${y} L${merge - 34} ${y} C ${merge - 14} ${y}, ${merge - 14} ${mid}, ${merge} ${mid}`);
</script>

<figure class="cover" aria-hidden="true">
  <svg viewBox="0 0 160 90">
    {#each paths as d, i}
      <path class="lane" style:--i={i} pathLength="1" {d} />
      <text class="label" x={x0} y={ys[i] - 2.4}>{lanes[i]}</text>
    {/each}
    <path class="trunk" pathLength="1" d={`M${merge} ${mid} L${x1} ${mid}`} />
    <circle class="halo" cx={x1} cy={mid} r="3.6" />
    <circle class="end" cx={x1} cy={mid} r="1.6" />
    <text class="label now" x={x1} y={mid - 4.4} text-anchor="end">{end}</text>
  </svg>
  <p class="title">{lead} <em>{accent}</em> {rest}</p>
</figure>

<style>
  .cover { --go: #0f8a54; position: relative; margin: 1.6em 0; aspect-ratio: 16 / 9; overflow: hidden; container-type: inline-size; border: 1px solid var(--line); border-radius: 10px; background: var(--surface-alt); color: var(--ink); }
  :global(html[data-theme="dark"]) .cover { --go: #2fd38a; }
  @media (prefers-color-scheme: dark) { :global(html:not([data-theme="light"])) .cover { --go: #2fd38a; } }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  .title { position: absolute; left: 6.25%; top: 8%; margin: 0; font: 400 clamp(19px, 5.4cqi, 42px)/1.02 var(--serif-display, "Instrument Serif", serif); letter-spacing: -.01em; color: var(--ink); }
  .title em { font-style: italic; color: var(--go); }
  .lane { fill: none; stroke: var(--ink); stroke-opacity: .55; stroke-width: .55; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw 1.8s cubic-bezier(.5, 0, .2, 1) calc(.2s + var(--i) * .18s) forwards; }
  .trunk { fill: none; stroke: var(--ink); stroke-width: .9; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw .9s cubic-bezier(.5, 0, .2, 1) 2.1s forwards; }
  .end { fill: var(--go); opacity: 0; animation: show .4s ease 2.95s forwards; }
  .halo { fill: var(--go); opacity: 0; transform-box: fill-box; transform-origin: center; animation: halo 2.4s ease-out 3.3s infinite; }
  .label { font: 750 2.4px Inter, "Helvetica Neue", Helvetica, Arial, sans-serif; letter-spacing: .14em; text-transform: uppercase; fill: var(--muted); }
  .label.now { fill: var(--ink); }
  @keyframes draw { to { stroke-dashoffset: 0; } }
  @keyframes show { to { opacity: 1; } }
  @keyframes halo { 0% { opacity: .35; transform: scale(.4); } 100% { opacity: 0; transform: scale(1.7); } }
  @media (prefers-reduced-motion: reduce) {
    .lane, .trunk { animation: none; stroke-dashoffset: 0; }
    .end { animation: none; opacity: 1; }
    .halo { animation: none; }
  }
  @media (max-width: 520px) { .label { font-size: 3.2px; } }
</style>
