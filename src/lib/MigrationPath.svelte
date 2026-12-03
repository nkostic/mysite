<script lang="ts">
  // The brownfield path from two native apps to one Expo app, as five stages. Each stage has a small drawing
  // (decorative) next to its title and description (real text, read in order by assistive tech).
  type Stage = { title: string; text: string };
  let {
    label = "From native apps to Expo, in five stages",
    native = "Native (Swift, Kotlin)",
    rn = "React Native",
    stages = [
      { title: "Two native apps", text: "An iOS app in Swift and an Android app in Kotlin, built by separate teams." },
      { title: "React Native first", text: "New features are built as React Native packages, and existing screens are rebuilt one by one." },
      { title: "Shipped as dependencies", text: "React Native is packaged as an AAR for Gradle and an XCFramework for Swift Package Manager. The native apps keep shipping." },
      { title: "Rebuild everything", text: "Release after release, more of the app moves over until the native apps are thin shells." },
      { title: "One Expo app, with EAS", text: "The shells move into an Expo app as native modules. EAS builds, updates and submits it." },
    ],
  }: { label?: string; native?: string; rn?: string; stages?: Stage[] } = $props();
</script>

{#snippet phone(x: number, name: string, rnHeight = 0, shell = false)}
  <rect class={shell ? "shell" : "native"} x={x} y="10" width="26" height="46" rx="4" />
  {#if rnHeight}<rect class="rn" x={x + (shell ? 2.4 : 3)} y={56 - (shell ? 2.4 : 3) - rnHeight} width={26 - (shell ? 4.8 : 6)} height={rnHeight} rx="2" />{/if}
  <text class="t" x={x + 13} y="64" text-anchor="middle">{name}</text>
{/snippet}

<figure class="path">
  <figcaption>
    <span>{label}</span>
    <span class="legend"><i class="k-native"></i>{native}<i class="k-rn"></i>{rn}</span>
  </figcaption>
  <ol>
    {#each stages as stage, i}
      <li>
        <svg viewBox="0 0 120 73" aria-hidden="true">
          {#if i === 0}
            {@render phone(30, "Android")}
            {@render phone(64, "iOS")}
          {:else if i === 1}
            {@render phone(6, "Android")}
            {@render phone(88, "iOS")}
            <rect class="ws" x="42" y="10" width="36" height="46" rx="4" />
            {#each [0, 1, 2] as r}{#each [0, 1] as c}<rect class="rn tile" style:--d={r * 2 + c} x={47 + c * 14} y={15 + r * 13} width="12" height="10" rx="1.5" />{/each}{/each}
            <text class="t" x="60" y="64" text-anchor="middle">RN</text>
          {:else if i === 2}
            {@render phone(14, "Android", 14)}
            {@render phone(80, "iOS", 14)}
            <text class="t s" x="27" y="70" text-anchor="middle">AAR · Gradle</text>
            <text class="t s" x="93" y="70" text-anchor="middle">XCFramework · SPM</text>
            <rect class="ws" x="48" y="18" width="24" height="28" rx="4" />
            {#each [0, 1] as r}{#each [0, 1] as c}<rect class="rn" x={51.5 + c * 9} y={21.5 + r * 11.5} width="8" height="9" rx="1.5" />{/each}{/each}
            <path class="flow" d="M48 38 C 44 38, 44 44, 40 44" />
            <path class="flow" d="M72 38 C 76 38, 76 44, 80 44" />
          {:else if i === 3}
            {@render phone(30, "Android", 40.6, true)}
            {@render phone(64, "iOS", 40.6, true)}
          {:else}
            <rect class="rn" x="30" y="10" width="26" height="46" rx="4" />
            <text class="t on" x="43" y="35" text-anchor="middle">Expo</text>
            <text class="t" x="43" y="64" text-anchor="middle">iOS · Android</text>
            {#each ["Build", "Update", "Submit"] as chip, c}
              <rect class="chip" x="66" y={12 + c * 15} width="26" height="10" rx="5" />
              <text class="t" x="79" y={18.4 + c * 15} text-anchor="middle">{chip}</text>
              <path class="flow" d={`M56 ${20 + c * 13} L66 ${17 + c * 15}`} />
            {/each}
            <text class="t" x="98" y="34" text-anchor="start">EAS</text>
          {/if}
        </svg>
        <div class="copy">
          <span class="num">{String(i + 1).padStart(2, "0")}</span>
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
  .legend { display: inline-flex; align-items: center; gap: 6px; color: var(--muted); }
  .legend i { width: 10px; height: 10px; border-radius: 2px; display: inline-block; }
  .legend i + i, .legend i:nth-of-type(2) { margin-left: 10px; }
  .k-native { background: var(--ink); }
  .k-rn { background: var(--go); }
  ol { list-style: none; margin: 0; padding: 0; }
  li { position: relative; display: grid; grid-template-columns: minmax(0, 260px) minmax(0, 1fr); gap: 24px; align-items: center; padding: 14px 0; border-top: 1px solid var(--line); }
  li:first-child { border-top: 0; }
  svg { width: 100%; height: auto; display: block; overflow: visible; }
  .native { fill: var(--ink); }
  .shell { fill: none; stroke: var(--ink); stroke-width: 1.6; }
  .rn { fill: var(--go); }
  .ws { fill: none; stroke: var(--go); stroke-width: .7; stroke-dasharray: 2 1.4; }
  .chip { fill: none; stroke: var(--ink); stroke-width: .6; }
  .flow { fill: none; stroke: var(--muted); stroke-width: .6; stroke-dasharray: 1.4 1.2; }
  .t { font: 750 4.2px Inter, "Helvetica Neue", Helvetica, Arial, sans-serif; letter-spacing: .08em; text-transform: uppercase; fill: var(--muted); }
  .t.s { font-size: 3.6px; }
  .t.on { fill: var(--surface-alt); font-size: 5px; letter-spacing: .04em; text-transform: none; }
  .copy { display: grid; gap: 4px; }
  .num { font-size: 10px; font-weight: 750; letter-spacing: .14em; color: var(--go); }
  strong { font-size: 19px; line-height: 1.2; letter-spacing: -.02em; color: var(--ink); }
  .copy p { margin: 0 !important; color: var(--muted); font-size: 15px; line-height: 1.5; }
  .tile { transform-box: fill-box; transform-origin: center; animation: pop .4s cubic-bezier(.3, 1.5, .5, 1) both; animation-delay: calc(var(--d) * .12s); }
  @keyframes pop { from { transform: scale(0); } }
  @media (prefers-reduced-motion: reduce) { .tile { animation: none; } }
  @media (max-width: 620px) {
    .path { padding: 18px 16px 4px; }
    li { grid-template-columns: 1fr; gap: 10px; padding: 16px 0; }
    svg { max-width: 320px; }
  }
</style>
