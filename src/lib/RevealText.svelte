<script lang="ts">
  // Splits text into words that rise in one after another (styles in app.css). Rendered on the server,
  // so the animation starts with the first paint and the text is there even without JavaScript.
  let { text, start = 0 }: { text: string; start?: number } = $props();
  const words = $derived(text.split(/\s+/).filter(Boolean));
</script>

{#each words as word, index}{#if index > 0}{" "}{/if}<span class="w"><span style={`--i: ${start + index}`}>{word}</span></span>{/each}
