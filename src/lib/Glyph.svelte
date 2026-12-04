<script lang="ts">
  // Small line icons drawn as SVG. Unicode arrows (↗ → ← ↓) and ⌕ are drawn as blue emoji or missing
  // glyphs on some devices (iOS in particular), so the UI uses these instead. Always decorative: the link
  // or button text next to it carries the meaning.
  type Name = "up-right" | "right" | "left" | "down" | "search";
  let { name, class: className = "" }: { name: Name; class?: string } = $props();
</script>

<svg class={`glyph ${className}`} viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
  {#if name === "up-right"}
    <path d="M7 17 17 7M8 7h9v9" />
  {:else if name === "right"}
    <path d="M4 12h16M13 5l7 7-7 7" />
  {:else if name === "left"}
    <path d="M20 12H4M11 5l-7 7 7 7" />
  {:else if name === "down"}
    <path d="M12 4v16M5 13l7 7 7-7" />
  {:else}
    <circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" />
  {/if}
</svg>

<style>
  .glyph { display: inline-block; flex: none; vertical-align: -0.125em; overflow: visible; }
</style>
