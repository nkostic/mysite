<script lang="ts">
  import { android, apple, expo, react } from "$lib/brand-icons";

  // The brownfield path from three codebases (web, iOS, Android) to shared React Native packages, and the
  // planned move into one Expo app with EAS. Each stage has a small drawing (decorative) next to its title and
  // description (real text, read in order by assistive tech). The last stage is drawn dashed: it is the plan.
  type Stage = { title: string; text: string; planned?: boolean };
  let {
    label = "From three codebases to shared React Native",
    native = "Platform code (web, Swift, Kotlin)",
    rn = "Shared React Native",
    plannedLabel = "The road ahead",
    names = { web: "Web", android: "Android", ios: "iOS" },
    stages = [
      { title: "Three codebases", text: "A web app in TypeScript and React, an iOS app in Swift and an Android app in Kotlin, each built by its own team." },
      { title: "React Native first", text: "New features are built once as React Native packages, and existing screens are rebuilt one by one." },
      { title: "Shipped as dependencies", text: "The packages reach the web through npm, Android as an AAR through Gradle, and iOS as an XCFramework through Swift Package Manager. Every app keeps shipping." },
      { title: "Rebuild everything", text: "Release after release, more of each app moves to the shared packages, and the native apps become thin shells." },
      { title: "Next: one Expo app, with EAS", text: "The plan: move the shells into one Expo app for iOS, Android and web, with EAS for builds, over-the-air updates and store submissions.", planned: true },
    ],
  }: { label?: string; native?: string; rn?: string; plannedLabel?: string; names?: { web: string; android: string; ios: string }; stages?: Stage[] } = $props();

  // Targets along the bottom: a browser window and two phones.
  const web = { x: 6, y: 48, w: 60, h: 40, cx: 36 };
  const droid = { x: 84, y: 44, w: 26, h: 44, cx: 97 };
  const ios = { x: 126, y: 44, w: 26, h: 44, cx: 139 };
  type Mode = "native" | "part" | "shell" | "planned";
</script>

{#snippet icon(d: string, x: number, y: number, size = 5, cls = "mark")}
  <path class={cls} {d} transform={`translate(${x} ${y}) scale(${size / 24})`} />
{/snippet}

{#snippet globe(x: number, y: number, size = 5)}
  <g class="globe" transform={`translate(${x} ${y}) scale(${size / 24})`}>
    <circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2c3 3 4.5 6.5 4.5 10S15 19 12 22M12 2C9 5 7.5 8.5 7.5 12S9 19 12 22" />
  </g>
{/snippet}

{#snippet targets(mode: Mode)}
  <!-- web: a browser window -->
  <g class={`t-${mode}`}>
    <rect class="body" x={web.x} y={web.y} width={web.w} height={web.h} rx="3" />
    <line class="bar" x1={web.x} x2={web.x + web.w} y1={web.y + 6} y2={web.y + 6} />
    {#each [0, 1, 2] as dot}<circle class="dot" cx={web.x + 4 + dot * 3} cy={web.y + 3} r=".8" />{/each}
    {#if mode !== "native"}<rect class="fill" x={web.x + 3} y={mode === "part" ? web.y + web.h - 13 : web.y + 9} width={web.w - 6} height={mode === "part" ? 10 : web.h - 12} rx="1.5" />{/if}
    {#each [droid, ios] as phone}
      <rect class="body" x={phone.x} y={phone.y} width={phone.w} height={phone.h} rx="4" />
      {#if mode !== "native"}<rect class="fill" x={phone.x + 3} y={mode === "part" ? phone.y + phone.h - 15 : phone.y + 3} width={phone.w - 6} height={mode === "part" ? 12 : phone.h - 6} rx="2" />{/if}
    {/each}
  </g>
  {@render globe(web.cx - 9, 91.2, 4.6)}<text class="t" x={web.cx - 3} y="95" >{names.web}</text>
  {@render icon(android, droid.cx - 11, 91.2, 4.6)}<text class="t" x={droid.cx - 5} y="95">{names.android}</text>
  {@render icon(apple, ios.cx - 6, 91, 4.6)}<text class="t" x={ios.cx} y="95">{names.ios}</text>
{/snippet}

{#snippet workspace()}
  <rect class="ws" x="50" y="4" width="60" height="30" rx="4" />
  {@render icon(react, 54, 8, 7, "react")}
  {#each [0, 1] as r}{#each [0, 1, 2, 3] as c}<rect class="rn tile" style:--d={r * 4 + c} x={64 + c * 11} y={8 + r * 12} width="9" height="9" rx="1.5" />{/each}{/each}
{/snippet}

<figure class="path">
  <figcaption>
    <span>{label}</span>
    <span class="legend"><span><i class="k-native"></i>{native}</span><span><i class="k-rn"></i>{rn}</span></span>
  </figcaption>
  <ol>
    {#each stages as stage, i}
      <li class:planned={stage.planned}>
        <svg viewBox="0 0 160 104" aria-hidden="true">
          {#if i === 0}
            {@render targets("native")}
          {:else if i === 1}
            {@render workspace()}
            {@render targets("native")}
          {:else if i === 2}
            {@render workspace()}
            <path class="flow" d={`M66 34 C 66 42, ${web.cx} 40, ${web.cx} ${web.y}`} />
            <path class="flow" d={`M80 34 C 80 40, ${droid.cx} 38, ${droid.cx} ${droid.y}`} />
            <path class="flow" d={`M94 34 C 94 40, ${ios.cx} 38, ${ios.cx} ${ios.y}`} />
            {@render targets("part")}
            <text class="t s" x={web.cx} y="102" text-anchor="middle">npm</text>
            <text class="t s" x={droid.cx} y="102" text-anchor="middle">AAR · Gradle</text>
            <text class="t s" x={ios.cx + 2} y="102" text-anchor="middle">XCFramework · SPM</text>
          {:else if i === 3}
            {@render workspace()}
            <path class="flow" d={`M66 34 C 66 42, ${web.cx} 40, ${web.cx} ${web.y}`} />
            <path class="flow" d={`M80 34 C 80 40, ${droid.cx} 38, ${droid.cx} ${droid.y}`} />
            <path class="flow" d={`M94 34 C 94 40, ${ios.cx} 38, ${ios.cx} ${ios.y}`} />
            {@render targets("shell")}
          {:else}
            <rect class="expo-box" x="44" y="4" width="50" height="30" rx="4" />
            {@render icon(expo, 49, 12.5, 12, "expo")}
            <text class="t big" x="64" y="21.4">Expo</text>
            {#each ["Build", "Update", "Submit"] as chip, c}
              <rect class="chip" x="104" y={3 + c * 11} width="50" height="8.6" rx="4.3" />
              <text class="t" x="129" y={8.6 + c * 11} text-anchor="middle">EAS {chip}</text>
            {/each}
            <path class="flow" d={`M60 34 C 60 42, ${web.cx} 40, ${web.cx} ${web.y}`} />
            <path class="flow" d={`M72 34 C 72 40, ${droid.cx} 38, ${droid.cx} ${droid.y}`} />
            <path class="flow" d={`M84 34 C 84 40, ${ios.cx} 38, ${ios.cx} ${ios.y}`} />
            {@render targets("planned")}
          {/if}
        </svg>
        <div class="copy">
          <span class="num">{String(i + 1).padStart(2, "0")}{#if stage.planned}<span class="badge">{plannedLabel}</span>{/if}</span>
          <strong>{stage.title}</strong>
          <p>{stage.text}</p>
        </div>
      </li>
    {/each}
  </ol>
</figure>

<style>
  .path { --go: #0f8a54; margin: 2em 0; padding: 22px 24px 8px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface-alt); color: var(--ink); }
  :global(html[data-theme="dark"]) .path { --go: #2fd38a; }
  @media (prefers-color-scheme: dark) { :global(html:not([data-theme="light"])) .path { --go: #2fd38a; } }
  figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 16px; margin-bottom: 10px; text-transform: uppercase; font-size: 10px; font-weight: 750; letter-spacing: .14em; }
  .legend { display: inline-flex; flex-wrap: wrap; gap: 6px 14px; color: var(--muted); }
  .legend > span { display: inline-flex; align-items: center; gap: 6px; }
  .legend i { width: 10px; height: 10px; border-radius: 2px; display: inline-block; }
  .k-native { background: var(--ink); }
  .k-rn { background: var(--go); }
  ol { list-style: none; margin: 0; padding: 0; }
  li { display: grid; grid-template-columns: minmax(0, 290px) minmax(0, 1fr); gap: 28px; align-items: center; padding: 18px 0; border-top: 1px solid var(--line); }
  li:first-child { border-top: 0; }
  svg { width: 100%; height: auto; display: block; overflow: visible; }

  /* targets */
  .t-native .body { fill: var(--ink); }
  .t-native .bar { stroke: var(--surface-alt); stroke-width: .5; }
  .t-native .dot { fill: var(--surface-alt); }
  .t-part .body { fill: var(--ink); }
  .t-part .bar { stroke: var(--surface-alt); stroke-width: .5; }
  .t-part .dot { fill: var(--surface-alt); }
  .t-shell .body { fill: none; stroke: var(--ink); stroke-width: 1.6; }
  .t-shell .bar { stroke: var(--ink); stroke-width: .8; }
  .t-shell .dot { fill: var(--ink); }
  .t-planned .body { fill: none; stroke: var(--go); stroke-width: .8; stroke-dasharray: 2 1.4; }
  .t-planned .bar { stroke: var(--go); stroke-width: .5; stroke-dasharray: 2 1.4; }
  .t-planned .dot { fill: var(--go); }
  .fill { fill: var(--go); }
  .t-planned .fill { fill: var(--go); fill-opacity: .28; }

  .rn { fill: var(--go); }
  .ws { fill: none; stroke: var(--go); stroke-width: .7; stroke-dasharray: 2 1.4; }
  .expo-box { fill: none; stroke: var(--go); stroke-width: .8; stroke-dasharray: 2 1.4; }
  .chip { fill: none; stroke: var(--muted); stroke-width: .5; stroke-dasharray: 1.6 1.2; }
  .flow { fill: none; stroke: var(--muted); stroke-width: .6; stroke-dasharray: 1.4 1.2; }
  .mark { fill: var(--ink); }
  .react { fill: var(--go); }
  .expo { fill: var(--ink); }
  .globe { fill: none; stroke: var(--ink); stroke-width: 2; }
  .t { font: 750 4px Inter, "Helvetica Neue", Helvetica, Arial, sans-serif; letter-spacing: .08em; text-transform: uppercase; fill: var(--muted); }
  .t.s { font-size: 3.4px; }
  .t.big { font-size: 7px; letter-spacing: 0; text-transform: none; fill: var(--ink); }

  .copy { display: grid; gap: 4px; }
  .num { display: flex; align-items: center; gap: 10px; font-size: 10px; font-weight: 750; letter-spacing: .14em; color: var(--go); }
  .badge { padding: 3px 8px; border: 1px dashed var(--go); border-radius: 999px; font-size: 9px; text-transform: uppercase; }
  strong { font-size: 19px; line-height: 1.2; letter-spacing: -.02em; color: var(--ink); }
  .copy p { margin: 0 !important; color: var(--muted); font-size: 15px; line-height: 1.5; }
  .tile { transform-box: fill-box; transform-origin: center; animation: pop .4s cubic-bezier(.3, 1.5, .5, 1) both; animation-delay: calc(var(--d) * .08s); }
  @keyframes pop { from { transform: scale(0); } }
  @media (prefers-reduced-motion: reduce) { .tile { animation: none; } }
  @media (max-width: 620px) {
    .path { padding: 18px 16px 4px; }
    li { grid-template-columns: 1fr; gap: 12px; padding: 18px 0; }
    svg { max-width: 340px; }
  }
</style>
