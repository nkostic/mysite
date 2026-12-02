/** Rolls a number up from zero the first time it scrolls into view. The server-rendered text stays the final value. */
export function countUp(node: HTMLElement, { value, format }: { value: number; format: (value: number) => string }) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let frame = 0;
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 1600);
      node.textContent = format(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }, { threshold: 0.6 });
  observer.observe(node);
  return { destroy() { observer.disconnect(); cancelAnimationFrame(frame); } };
}
