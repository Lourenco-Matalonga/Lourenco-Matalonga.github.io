/**
 * Spotlight: one delegated, rAF-throttled `pointermove` listener that writes the pointer's
 * position inside the hovered `[data-spotlight]` surface to `--mx` / `--my`. CSS turns those
 * into a faint specular surface and a 1px border sheen (see `global.css`).
 *
 * Only runs for fine, hovering pointers without a reduced-motion preference, and only ever
 * touches two custom properties, never layout. The init guard lives on `window`, so View
 * Transition navigations never bind it twice.
 */
const SELECTOR = '[data-spotlight]';

declare global {
  interface Window {
    __lmSpotlight?: boolean;
  }
}

export function initSpotlight(): void {
  if (window.__lmSpotlight) return;
  window.__lmSpotlight = true;

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let frame = 0;
  let pending: { el: HTMLElement; x: number; y: number } | null = null;

  const flush = (): void => {
    frame = 0;
    if (!pending) return;
    const { el, x, y } = pending;
    pending = null;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${Math.round(x - rect.left)}px`);
    el.style.setProperty('--my', `${Math.round(y - rect.top)}px`);
  };

  document.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse' || !finePointer.matches || reducedMotion.matches) return;
      const target = event.target instanceof Element ? event.target : null;
      const el = target?.closest<HTMLElement>(SELECTOR);
      if (!el) return;
      pending = { el, x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(flush);
    },
    { passive: true },
  );
}
