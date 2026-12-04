<script lang="ts">
  import { onMount } from "svelte";
  import { highlighted, hub, places, type PlaceId } from "$lib/journey";

  // The 3D globe is decorative: the list of places beside it carries the same information and controls it.
  let { focus = null }: { focus?: PlaceId | null } = $props();

  let host: HTMLDivElement;
  let ready = $state(false);
  let failed = $state(false);
  let globe: { focusOn(id: PlaceId): void; setColors(colors: { ink: string; base: string; accent: string; hub: string }): void; dispose(): void } | undefined;

  $effect(() => {
    if (focus && ready) globe?.focusOn(focus);
  });

  // Dark ink on a light disc in the light theme, bright ink on a dark disc in the dark theme.
  const colors = () => {
    const styles = getComputedStyle(host);
    return { ink: styles.getPropertyValue("--ink").trim() || "#0b0b0b", base: styles.getPropertyValue("--surface-alt").trim() || "#ecebe6", accent: styles.getPropertyValue("--go").trim() || "#0f8a54", hub: styles.getPropertyValue("--hub").trim() || "#d6322b" };
  };

  onMount(() => {
    let disposed = false;
    // Follow theme changes: the toggle sets html[data-theme]; the system setting changes the media query.
    const repaint = () => globe?.setColors(colors());
    const themeWatch = new MutationObserver(repaint);
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const media = matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", repaint);

    // Only download three.js when the globe is about to scroll into view.
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      try {
        const { createGlobe } = await import("$lib/globe");
        const created = await createGlobe(host, places, { reduced: matchMedia("(prefers-reduced-motion: reduce)").matches, colors: colors(), hub, highlighted });
        if (disposed) return created.dispose();
        globe = created;
        ready = true;
      } catch {
        failed = true;   // no WebGL: the place list still works
      }
    }, { rootMargin: "400px" });
    observer.observe(host);
    return () => {
      disposed = true;
      observer.disconnect();
      themeWatch.disconnect();
      media.removeEventListener("change", repaint);
      globe?.dispose();
    };
  });
</script>

<div class="globe" class:ready class:failed bind:this={host}></div>

<style>
  .globe { position: relative; width: 100%; aspect-ratio: 1; cursor: grab; }
  .globe:active { cursor: grabbing; }
  .globe :global(canvas) { position: relative; width: 100% !important; height: 100% !important; display: block; opacity: 0; transition: opacity .9s ease; }
  .globe.ready :global(canvas) { opacity: 1; }
  .globe.failed { display: none; }
  @media (prefers-reduced-motion: reduce) { .globe :global(canvas) { transition: none; } }
</style>
