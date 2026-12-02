<script lang="ts">
  import { onMount } from "svelte";
  import { places, type PlaceId } from "$lib/journey";

  // The 3D globe is decorative: the list of places beside it carries the same information and controls it.
  let { focus = null, bands, coords }: { focus?: PlaceId | null; bands: string[]; coords: string } = $props();

  let host: HTMLDivElement;
  let ready = $state(false);
  let failed = $state(false);
  let globe: { focusOn(id: PlaceId): void; dispose(): void } | undefined;

  $effect(() => {
    if (focus && ready) globe?.focusOn(focus);
  });

  onMount(() => {
    let disposed = false;
    // Only download three.js when the globe is about to scroll into view.
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      try {
        const { createGlobe } = await import("$lib/globe");
        const accent = getComputedStyle(host).getPropertyValue("--globe-accent").trim() || "#4f6bff";
        const created = await createGlobe(host, places, { reduced: matchMedia("(prefers-reduced-motion: reduce)").matches, accent, bands, coords });
        if (disposed) return created.dispose();
        globe = created;
        ready = true;
      } catch {
        failed = true;   // no WebGL: the place list still works
      }
    }, { rootMargin: "400px" });
    observer.observe(host);
    return () => { disposed = true; observer.disconnect(); globe?.dispose(); };
  });
</script>

<div class="globe" class:ready class:failed bind:this={host}></div>

<style>
  .globe { --globe-accent: #4f6bff; position: relative; width: 100%; aspect-ratio: 1; cursor: grab; }
  .globe:active { cursor: grabbing; }
  .globe::before { content: ""; position: absolute; inset: 12%; border-radius: 50%; background: radial-gradient(circle at 50% 45%, rgba(79, 107, 255, .28), transparent 68%); filter: blur(30px); pointer-events: none; }
  .globe :global(canvas) { position: relative; width: 100% !important; height: 100% !important; display: block; opacity: 0; transition: opacity .9s ease; }
  .globe.ready :global(canvas) { opacity: 1; }
  .globe.failed { display: none; }
  @media (prefers-reduced-motion: reduce) { .globe :global(canvas) { transition: none; } }
</style>
