<script lang="ts">
  import { page } from "$app/state";
  import { locales, localeMeta, localizePath, stripLocale } from "$lib/i18n";
  import { i18n } from "$lib/i18n/state.svelte";
  import ThemeToggle from "$lib/ThemeToggle.svelte";

  const neutralPath = $derived(stripLocale(page.url.pathname));
  let open = $state(false);
  let root: HTMLElement;
  let button: HTMLButtonElement;
  const id = "language-menu";

  // An explicit choice overrides the browser language on later visits.
  function remember(code: string) {
    try { localStorage.setItem("lang", code); } catch { /* storage unavailable */ }
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === "Escape" && open) { open = false; button.focus(); }
  }
  // Close when focus or a click leaves the menu.
  function onFocusOut(event: FocusEvent) {
    if (!root.contains(event.relatedTarget as Node | null)) open = false;
  }
  function onWindowClick(event: MouseEvent) {
    if (open && !root.contains(event.target as Node)) open = false;
  }
</script>

<svelte:window onclick={onWindowClick} />

<div class="controls">
  <nav class="switcher" aria-label={i18n.t.switcher.aria} bind:this={root} onkeydown={onKeydown} onfocusout={onFocusOut}>
    <button type="button" class="lang-button" bind:this={button} aria-expanded={open} aria-controls={id} onclick={() => (open = !open)}>
      <span aria-hidden="true">{i18n.locale}</span><span class="sr-only">{i18n.t.switcher.aria}: {localeMeta[i18n.locale].label}</span>
      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
    </button>
    <ul {id} class="menu" hidden={!open}>
      {#each locales as code}
        <li>
          {#if code === i18n.locale}
            <span class="item current" aria-current="true" lang={localeMeta[code].htmlLang}><span class="code" aria-hidden="true">{code}</span>{localeMeta[code].label}</span>
          {:else}
            <a class="item" href={localizePath(code, neutralPath)} lang={localeMeta[code].htmlLang} hreflang={localeMeta[code].htmlLang} data-sveltekit-reload onclick={() => remember(code)}><span class="code" aria-hidden="true">{code}</span>{localeMeta[code].label}</a>
          {/if}
        </li>
      {/each}
    </ul>
  </nav>
  <ThemeToggle />
</div>

<style>
  .controls { display: inline-flex; align-items: center; gap: 16px; }
  .switcher { position: relative; }
  .lang-button { min-height: 34px; display: inline-flex; align-items: center; gap: 5px; padding: 0 4px; border: 0; background: none; color: inherit; font: inherit; text-transform: uppercase; font-size: 11px; font-weight: 700; letter-spacing: .12em; line-height: 1; cursor: pointer; }
  .lang-button[aria-expanded="true"] svg { transform: rotate(180deg); }
  .menu { position: absolute; z-index: 20; top: calc(100% + 8px); right: 0; min-width: 200px; white-space: nowrap; margin: 0; padding: 6px; list-style: none; border: 1px solid var(--line-strong); border-radius: 10px; background: var(--paper); color: var(--ink); box-shadow: 0 12px 32px var(--shadow, rgba(0, 0, 0, .18)); text-transform: none; letter-spacing: 0; }
  .menu[hidden] { display: none; }
  .item { min-height: 36px; display: flex; align-items: center; gap: 12px; padding: 0 10px; border-radius: 6px; color: var(--ink); font-size: 14px; font-weight: 600; text-decoration: none; }
  a.item:hover, a.item:focus-visible { background: var(--surface-alt); }
  .item.current { background: var(--ink); color: var(--on-ink); }
  .code { width: 22px; text-transform: uppercase; font-size: 10px; font-weight: 750; letter-spacing: .12em; opacity: .7; }
</style>
