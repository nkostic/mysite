<script lang="ts">
  import { onMount } from "svelte";

  // A portrait that assembles itself out of characters, shows them under the pointer, and dissolves
  // back into drifting characters as it scrolls away. The <img> is the real content; the canvas only
  // draws on top of it, so the photo still works without JavaScript and for reduced motion.
  let { src, alt, width, height, class: className = "" }: { src: string; alt: string; width: number; height: number; class?: string } = $props();

  let wrap: HTMLDivElement;
  let photo: HTMLImageElement;
  let canvas: HTMLCanvasElement;
  let live = $state(false);

  const RAMP = " .`':,;~-_+<>i!lI?/|()1{}[]rcvunxzjftLCJUYXZO0Qoahkbdpqwm*#MW&8%B@$";
  const ALT = "01{}<>/\\|$#&?!%;:=+NKAEX";
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

  onMount(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0, H = 0, dpr = 1, cell = 7, cols = 0, rows = 0;
    let lum = new Float32Array(0), seed = new Float32Array(0), jitter = new Float32Array(0);
    let atlas: HTMLCanvasElement | null = null;
    let frame = 0, start = 0, lastScroll = 0, lastT = 0, scramble = 0, tick = -1;
    const pointer = { x: 0, y: 0, a: 0 };
    let pointerTarget = 0;
    let visible = true;
    // the idle scan: a band of characters that drifts down the portrait every few seconds
    let scanStart = -1, scanTimer = 0, tapTimer = 0;
    const SCAN_MS = 4800, SCAN_EVERY = 8000;
    let color = "#fff";

    const readColors = () => {
      const styles = getComputedStyle(wrap);
      color = styles.getPropertyValue("--on-panel").trim() || "#fff";
    };

    function layout() {
      const rect = wrap.getBoundingClientRect();
      W = rect.width; H = rect.height; dpr = Math.min(devicePixelRatio || 1, 2);
      if (!W || !H || !photo.naturalWidth) return false;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      cell = Math.max(6, Math.round(W / 46));
      cols = Math.ceil(W / cell); rows = Math.ceil(H / cell);

      // Sample the photo the way object-fit: cover crops it, one pixel per character cell.
      const sample = document.createElement("canvas"); sample.width = cols; sample.height = rows;
      const g = sample.getContext("2d", { willReadFrequently: true })!;
      const scale = Math.max(W / photo.naturalWidth, H / photo.naturalHeight);
      const sw = W / scale, sh = H / scale, sx = (photo.naturalWidth - sw) / 2, sy = (photo.naturalHeight - sh) / 2;
      g.drawImage(photo, sx, sy, sw, sh, 0, 0, cols, rows);
      const data = g.getImageData(0, 0, cols, rows).data;
      lum = new Float32Array(cols * rows);
      for (let i = 0; i < cols * rows; i++) {
        const L = (data[i * 4] * .3 + data[i * 4 + 1] * .59 + data[i * 4 + 2] * .11) / 255;
        lum[i] = clamp((L - .5) * 1.25 + .5);   // the same extra contrast the CSS filter gives the photo
      }
      seed = Float32Array.from({ length: rows }, () => Math.random());
      jitter = new Float32Array(rows);

      // One white glyph per character, drawn once; frames copy from this strip.
      const all = RAMP + ALT, gw = Math.ceil(cell * dpr);
      atlas = document.createElement("canvas"); atlas.width = gw * all.length; atlas.height = gw;
      const a = atlas.getContext("2d")!;
      a.fillStyle = "#fff"; a.textAlign = "center"; a.textBaseline = "middle";
      a.font = `600 ${Math.round(cell * 1.15 * dpr)}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`;
      for (let i = 0; i < all.length; i++) a.fillText(all[i], gw * i + gw / 2, gw / 2 + 1);
      return true;
    }

    // How far the dissolve has run: 0 in place, 1 when it is complete. A portrait that is already on screen
    // when the page loads (the desktop hero) starts dissolving with the first scroll, so the effect happens
    // in view. One further down the page (phones) starts once its top nears the top of the screen.
    const scrollProgress = () => {
      const rect = wrap.getBoundingClientRect();
      const startsInView = rect.top + scrollY + rect.height * .5 <= innerHeight;
      const distance = startsInView ? scrollY : innerHeight * .04 - rect.top;
      return clamp(distance / (rect.height * (startsInView ? 1.35 : .85)));
    };

    function draw(now: number) {
      frame = 0;
      if (!atlas) return;
      const intro = clamp((now - start) / 2200);
      const e = scrollProgress();
      const dt = Math.max(16, now - (lastT || now - 16));
      const velocity = Math.abs(e - lastScroll) / dt * 1000; lastScroll = e; lastT = now;
      scramble = Math.max(clamp(velocity * 2.5) * smooth(0, .1, e), scramble * .9);
      pointer.a += (pointerTarget - pointer.a) * .18;

      // Intro: characters resolve top to bottom, then the photo wipes in behind them.
      const wipe = smooth(.35, 1, intro);
      photo.style.opacity = String(1 - smooth(.08, .42, e));
      photo.style.setProperty("--wipe", `${wipe * 115 - 15}%`);

      ctx!.setTransform(1, 0, 0, 1, 0, 0);
      ctx!.clearRect(0, 0, canvas.width, canvas.height);

      const stepTick = Math.floor(now / 70);
      if (stepTick !== tick) {
        tick = stepTick;
        for (let y = 0; y < rows; y++) jitter[y] = (Math.random() - .5) * cell * 6 * scramble * (Math.random() < .3 ? 1 : .15);
      }
      const drift = smooth(.3, 1, e), fade = 1 - smooth(.8, 1, e), cover = smooth(0, .28, e);
      const n = RAMP.length, gw = atlas.width / (RAMP.length + ALT.length);
      const lens = pointer.a > .01 ? Math.min(W, H) * .32 : 0;
      const scanP = scanStart >= 0 ? (now - scanStart) / SCAN_MS : -1;
      if (scanP > 1) scanStart = -1;
      const scanOn = scanP >= 0 && scanP <= 1, scanY = -.2 + scanP * 1.4, scanH = .28, scanK = 1 - cover;
      const scanAt = (yy: number) => (scanOn ? smooth(0, 1, clamp(1 - Math.abs(yy - scanY) / (scanH / 2))) * scanK : 0);
      let drew = false;

      for (let y = 0; y < rows; y++) {
        const yy = (y + .5) / rows;
        // during the intro a row shows characters until the photo's wipe line has passed it
        const introA = intro < 1 ? clamp((yy * 100 - (wipe * 115 - 15)) / 12 + 1) * smooth(0, .25 + yy * .3, intro) : 0;
        const shift = -drift * drift * W * (.25 + seed[y] * .9) + (jitter[y] || 0);
        for (let x = 0; x < cols; x++) {
          const L = lum[y * cols + x];
          if (L < .06) continue;
          let a = Math.max(introA, cover * fade, scanAt(yy));
          if (lens) {
            const dx = (x + .5) * cell - pointer.x, dy = (y + .5) * cell - pointer.y;
            a = Math.max(a, clamp(1 - Math.hypot(dx, dy) / lens) * 1.4 * pointer.a);
          }
          if (a < .03) continue;
          let k = Math.min(n - 1, Math.round(L * (n - 1)));
          const hash = ((x * 73856093) ^ (y * 19349663) ^ ((scramble > .02 || intro < .6 || scanOn) ? tick * 83492791 : 0)) >>> 0;
          if (k > 2 && (hash % 1000) / 1000 < .08 + scramble * .6 + (1 - intro) * .5) k = n + (hash >>> 11) % ALT.length;
          ctx!.globalAlpha = Math.min(1, a) * (.35 + L * .65);
          ctx!.drawImage(atlas, k * gw, 0, gw, gw, (x * cell + shift) * dpr, y * cell * dpr, gw, gw);
          drew = true;
        }
      }
      if (drew) {
        // tint the white glyphs with the panel's text colour
        ctx!.globalAlpha = 1;
        ctx!.globalCompositeOperation = "source-in";
        ctx!.fillStyle = color; ctx!.fillRect(0, 0, canvas.width, canvas.height);
        ctx!.globalCompositeOperation = "source-over";
      }
      if (lens) {
        // under the pointer the photo gives way to its characters: darken behind them
        const r = lens * dpr, gx = pointer.x * dpr, gy = pointer.y * dpr;
        const shade = ctx!.createRadialGradient(gx, gy, 0, gx, gy, r);
        shade.addColorStop(0, `rgba(0, 0, 0, ${.92 * pointer.a})`); shade.addColorStop(.55, `rgba(0, 0, 0, ${.7 * pointer.a})`); shade.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx!.globalCompositeOperation = "destination-over";
        ctx!.fillStyle = shade; ctx!.fillRect(gx - r, gy - r, r * 2, r * 2);
        ctx!.globalCompositeOperation = "source-over";
      }
      if (scanOn && scanK > .02) {
        // behind the scan band the photo dims so its characters read
        const top = (scanY - scanH) * H * dpr, bottom = (scanY + scanH) * H * dpr;
        const shade = ctx!.createLinearGradient(0, top, 0, bottom);
        shade.addColorStop(0, "rgba(0, 0, 0, 0)"); shade.addColorStop(.5, `rgba(0, 0, 0, ${.9 * scanK})`); shade.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx!.globalCompositeOperation = "destination-over";
        ctx!.fillStyle = shade; ctx!.fillRect(0, top, canvas.width, bottom - top);
        ctx!.globalCompositeOperation = "source-over";
      }
      // keep animating while anything is still moving
      if (scanOn || intro < 1 || scramble > .01 || Math.abs(pointer.a - pointerTarget) > .01 || pointer.a > .01) frame = requestAnimationFrame(draw);
    }

    const request = () => { if (!frame && visible) frame = requestAnimationFrame(draw); };
    const begin = () => {
      readColors();
      if (!layout()) return;
      live = true;
      start = performance.now();
      request();
      scanTimer = window.setInterval(() => {
        if (!visible || document.hidden || scanStart >= 0 || scrollProgress() > .15) return;
        scanStart = performance.now(); request();
      }, SCAN_EVERY);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = wrap.getBoundingClientRect();
      pointer.x = event.clientX - rect.left; pointer.y = event.clientY - rect.top; pointerTarget = 1; request();
    };
    // touch screens fire pointerleave right after a tap ends; the tap timer closes the lens there instead
    const onLeave = (event: PointerEvent) => { if (event.pointerType !== "mouse") return; pointerTarget = 0; request(); };
    // on touch screens a tap opens the lens where the finger lands, then lets it fade
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse") return;
      const rect = wrap.getBoundingClientRect();
      pointer.x = event.clientX - rect.left; pointer.y = event.clientY - rect.top; pointer.a = Math.max(pointer.a, .2); pointerTarget = 1; request();
      clearTimeout(tapTimer); tapTimer = window.setTimeout(() => { pointerTarget = 0; request(); }, 1400);
    };
    const onScroll = () => request();
    const resize = new ResizeObserver(() => { if (live && layout()) request(); });
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) request(); });
    const themeWatch = new MutationObserver(() => { readColors(); request(); });
    const media = matchMedia("(prefers-color-scheme: dark)");
    const onScheme = () => { readColors(); request(); };

    if (photo.complete && photo.naturalWidth) begin(); else photo.addEventListener("load", begin, { once: true });
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);
    wrap.addEventListener("pointerdown", onDown);
    addEventListener("scroll", onScroll, { passive: true });
    resize.observe(wrap); io.observe(wrap);
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    media.addEventListener("change", onScheme);

    return () => {
      cancelAnimationFrame(frame);
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
      wrap.removeEventListener("pointerdown", onDown);
      clearInterval(scanTimer); clearTimeout(tapTimer);
      removeEventListener("scroll", onScroll);
      resize.disconnect(); io.disconnect(); themeWatch.disconnect();
      media.removeEventListener("change", onScheme);
    };
  });
</script>

<div class={`portrait ${className}`} class:live bind:this={wrap}>
  <img bind:this={photo} {src} {alt} {width} {height} />
  <canvas bind:this={canvas} aria-hidden="true"></canvas>
</div>

<style>
  .portrait { position: relative; overflow: hidden; background: var(--panel); }
  img { display: block; width: 100%; height: 100%; object-fit: cover; filter: grayscale(1) contrast(1.08); }
  canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  /* a slow drift so the portrait never sits completely still; photo and characters move together */
  @media (prefers-reduced-motion: no-preference) {
    .portrait.live img, .portrait.live canvas { transform-origin: 50% 38%; animation: portrait-drift 22s ease-in-out infinite alternate; }
  }
  @keyframes portrait-drift { from { transform: scale(1); } to { transform: scale(1.06) translate(-1%, -.8%); } }
  /* With JavaScript and motion allowed, the photo waits for the canvas to bring it in.
     If the canvas never starts, it appears anyway after a moment. */
  @media (prefers-reduced-motion: no-preference) {
    :global(.js) .portrait:not(.live) img { opacity: 0; animation: photo-fallback .4s 1.5s forwards; }
    .portrait.live img { -webkit-mask-image: linear-gradient(to bottom, #000 var(--wipe, 100%), transparent calc(var(--wipe, 100%) + 14%)); mask-image: linear-gradient(to bottom, #000 var(--wipe, 100%), transparent calc(var(--wipe, 100%) + 14%)); }
  }
  @keyframes photo-fallback { to { opacity: 1; } }
</style>
