export function observeParallax(artwork: HTMLElement) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let inView = false;
  let running = false;
  let frame: number | null = null;

  function schedule() {
    if (frame !== null) return;
    frame = window.requestAnimationFrame(() => {
      const offset = Math.min(Math.max(window.scrollY, 0) * 0.16, 104);
      artwork.style.setProperty("--parallax-offset", `${offset}px`);
      frame = null;
    });
  }

  function sync() {
    const shouldRun = inView && !reducedMotion.matches;
    if (shouldRun === running) return;
    running = shouldRun;

    if (running) {
      window.addEventListener("scroll", schedule, { passive: true });
      schedule();
    } else {
      window.removeEventListener("scroll", schedule);
      if (frame !== null) window.cancelAnimationFrame(frame);
      frame = null;
      artwork.style.removeProperty("--parallax-offset");
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    inView = entry?.isIntersecting ?? false;
    sync();
  });

  observer.observe(artwork);
  reducedMotion.addEventListener("change", sync);
  return () => {
    observer.disconnect();
    inView = false;
    sync();
    reducedMotion.removeEventListener("change", sync);
  };
}
