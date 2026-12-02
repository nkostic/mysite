<script lang="ts">
  import { onMount } from "svelte";

  // An original cover for "The Questrade way": a fast track to a goal. A green market line launches along
  // speed streaks and chevrons, hits a target ring, and a counter rolls up to 100%. Decorative only
  // (hidden from assistive tech, no logos or Questrade assets).
  let { labels = ["QT", "Principal Engineer", "2026"], footer = "Agentic systems · Platform", goal = "Goal" }: { labels?: string[]; footer?: string; goal?: string } = $props();

  let percent = $state(100);
  onMount(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    percent = 0;
    const start = performance.now() + 300;
    let frame = requestAnimationFrame(function tick(now) {
      const t = Math.min(1, Math.max(0, (now - start) / 2400));
      percent = Math.round(100 * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  });

  // A deterministic, gently rising random walk.
  const points: [number, number][] = [];
  let y = 78;
  let seed = 11;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i <= 48; i++) {
    const x = (i / 48) * 100;
    y += (random() - .62) * 7 - .35;
    y = Math.min(86, Math.max(14, y));
    points.push([x, i === 48 ? 18 : y]);
  }
  const line = points.map(([x, py], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${py.toFixed(2)}`).join(" ");
  const area = `${line} L100 100 L0 100 Z`;
  const end = points.at(-1)!;
</script>

<figure class="cover" aria-hidden="true">
  <div class="streaks">{#each Array.from({ length: 9 }) as _, i}<i style:--i={i}></i>{/each}</div>
  <div class="track">{#each Array.from({ length: 7 }) as _, i}<b style:--i={i}>›</b>{/each}</div>
  <svg viewBox="0 0 100 100" preserveAspectRatio="none">
    <defs>
      <linearGradient id="qt-fill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#22c07a" stop-opacity=".38" />
        <stop offset="1" stop-color="#22c07a" stop-opacity="0" />
      </linearGradient>
    </defs>
    {#each [20, 40, 60, 80] as gy}<line class="grid" x1="0" x2="100" y1={gy} y2={gy} />{/each}
    <path class="area" d={area} fill="url(#qt-fill)" />
    <path class="line" d={line} pathLength="1" />
  </svg>
  <span class="target" style:left={`${end[0] - 1.5}%`} style:top={`calc(14% + ${end[1] * .86}%)`}><span></span></span>
  <div class="labels top">{#each labels as label}<span>{label}</span>{/each}</div>
  <div class="labels bottom"><span>{footer}</span><span class="up">{goal} ▲ {percent}%</span></div>
</figure>

<style>
  .cover { position: relative; margin: 1.6em 0; aspect-ratio: 16 / 8; overflow: hidden; border: 1px solid rgba(34, 192, 122, .25); border-radius: 10px; background: radial-gradient(120% 90% at 85% 10%, rgba(34, 192, 122, .22), transparent 60%), #06100c; color: #e8f6ef; }
  svg { position: absolute; inset: 14% 0 0; width: 100%; height: 86%; overflow: visible; }
  .grid { stroke: rgba(232, 246, 239, .07); stroke-width: .3; vector-effect: non-scaling-stroke; }
  .line { fill: none; stroke: #22c07a; stroke-width: 2.4; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw 2.4s cubic-bezier(.4, .1, .2, 1) .3s forwards; filter: drop-shadow(0 0 6px rgba(34, 192, 122, .55)); }
  .area { opacity: 0; animation: fade 1.2s ease 1.6s forwards; }
  /* fast track: streaks racing past, chevrons sweeping forward like runway lights */
  .streaks i { position: absolute; left: -40%; top: calc(12% + var(--i) * 9.5%); width: 36%; height: 1px; background: linear-gradient(90deg, transparent, rgba(34, 192, 122, .55), transparent); transform: skewX(-30deg); animation: streak 1.9s linear infinite; animation-delay: calc(var(--i) * -0.37s); opacity: .7; }
  .track { position: absolute; left: 18px; bottom: 38px; display: flex; gap: 6px; font: 600 22px/1 "Geist Mono", ui-monospace, monospace; color: #22c07a; }
  .track b { opacity: .15; animation: runway 1.4s ease-in-out infinite; animation-delay: calc(var(--i) * .12s); }
  .target { position: absolute; width: 26px; height: 26px; margin: -13px 0 0 -13px; border: 2px solid #22c07a; border-radius: 50%; transform: scale(0); animation: lock .45s cubic-bezier(.3, 1.6, .5, 1) 2.55s forwards; }
  .target span { position: absolute; inset: 6px; border-radius: 50%; background: #22c07a; box-shadow: 0 0 0 0 rgba(34, 192, 122, .6); animation: pulse 1.8s ease-out 3s infinite; }
  .labels { position: absolute; left: 18px; right: 18px; display: flex; justify-content: space-between; gap: 12px; font: 500 11px/1 "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: .1em; text-transform: uppercase; color: rgba(232, 246, 239, .78); }
  .top { top: 16px; }
  .top span:first-child { color: #22c07a; font-weight: 600; }
  .bottom { bottom: 14px; }
  .up { color: #22c07a; }
  @keyframes streak { to { left: 110%; } }
  @keyframes runway { 0%, 100% { opacity: .15; } 40% { opacity: 1; } }
  @keyframes lock { to { transform: scale(1); } }
  @keyframes draw { to { stroke-dashoffset: 0; } }
  @keyframes fade { to { opacity: 1; } }
  @keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(34, 192, 122, .55); } 100% { box-shadow: 0 0 0 14px rgba(34, 192, 122, 0); } }
  @media (prefers-reduced-motion: reduce) {
    .line { animation: none; stroke-dashoffset: 0; }
    .area { animation: none; opacity: 1; }
    .streaks i, .track b, .target span { animation: none; }
    .streaks i { left: calc(var(--i) * 11%); opacity: .35; }
    .track b { opacity: .7; }
    .target { animation: none; transform: none; }
  }
  @media (max-width: 680px) { .cover { aspect-ratio: 4 / 3; } .labels { font-size: 10px; left: 12px; right: 12px; } }
</style>
