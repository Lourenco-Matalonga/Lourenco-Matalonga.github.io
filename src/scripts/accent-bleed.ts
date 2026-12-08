/**
 * Accent bleed: while a project plate (or launch-rail row) is hovered or keyboard-focused, its
 * accent colour tints the host frame's hairlines (see `.bleed-rule` in global.css).
 *
 * Uses document-level delegation so it survives Astro client-side navigations without
 * re-binding, and never touches layout — only a CSS custom property and a data flag.
 * Hover and keyboard focus are tracked separately, so the pointer leaving a plate never clobbers
 * the accent of the plate that still holds keyboard focus (and vice versa).
 */
const SELECTOR = '[data-project-accent]';

declare global {
  interface Window {
    __lmAccentBleed?: boolean;
  }
}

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

/** The plate holding *keyboard* focus — a mouse click that focuses a button doesn't count. */
function keyboardFocusedPlate(): HTMLElement | null {
  const plate = plateFrom(document.activeElement);
  if (!plate) return null;
  try {
    return plate.matches(':has(:focus-visible)') ? plate : null;
  } catch {
    return plate.matches(':focus-within') ? plate : null;
  }
}

export function initAccentBleed(): void {
  if (window.__lmAccentBleed) return;
  window.__lmAccentBleed = true;

  let hovered: HTMLElement | null = null;
  const apply = (plate: HTMLElement | null): void =>
    setAccent(plate?.dataset.projectAccent ?? null);

  document.addEventListener('pointerover', (event) => {
    hovered = plateFrom(event.target);
    apply(hovered ?? keyboardFocusedPlate());
  });
  document.addEventListener('pointerout', (event) => {
    hovered = plateFrom(event.relatedTarget);
    apply(hovered ?? keyboardFocusedPlate());
  });
  document.addEventListener('focusin', (event) => apply(plateFrom(event.target) ?? hovered));
  document.addEventListener('focusout', (event) =>
    apply(plateFrom(event.relatedTarget) ?? hovered),
  );
  document.addEventListener('astro:after-swap', () => {
    hovered = null;
    setAccent(null);
  });
}
