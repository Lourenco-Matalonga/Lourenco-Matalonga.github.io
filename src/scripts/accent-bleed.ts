/**
 * Accent bleed: while a project plate is hovered or keyboard-focused, its accent colour
 * tints the host frame's hairlines (see `.bleed-rule` / `.bleed-indicator` in global.css).
 *
 * Uses document-level delegation so it survives Astro client-side navigations without
 * re-binding, and never touches layout — only two CSS custom properties.
 */
const SELECTOR = '[data-project-accent]';
let initialised = false;

function setAccent(accent: string | null): void {
  const root = document.documentElement;
  if (accent) {
    root.style.setProperty('--active-accent', accent);
    root.dataset.accentActive = '';
  } else {
    delete root.dataset.accentActive;
  }
}

function plateFrom(target: EventTarget | null): HTMLElement | null {
  return target instanceof Element ? target.closest<HTMLElement>(SELECTOR) : null;
}

export function initAccentBleed(): void {
  if (initialised) return;
  initialised = true;

  const fromTarget = (target: EventTarget | null): void =>
    setAccent(plateFrom(target)?.dataset.projectAccent ?? null);

  document.addEventListener('pointerover', (event) => fromTarget(event.target));
  document.addEventListener('pointerout', (event) => fromTarget(event.relatedTarget));
  document.addEventListener('focusin', (event) => fromTarget(event.target));
  document.addEventListener('focusout', (event) => fromTarget(event.relatedTarget));
  document.addEventListener('astro:after-swap', () => setAccent(null));
}
