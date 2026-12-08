/**
 * Light/dark toggle. Delegated on `document` so the button keeps working after
 * Astro client-side navigations swap the header.
 *
 * The init guard lives on `window` (not module scope), so even if this module is evaluated
 * twice — duplicate bundles, HMR — the listeners are only ever bound once per page lifetime.
 */
type Theme = 'light' | 'dark';
const KEY = 'theme';

declare global {
  interface Window {
    __lmThemeToggle?: boolean;
  }
}

function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function syncButtons(theme: Theme): void {
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]')) {
    button.setAttribute('aria-pressed', String(theme === 'dark'));
  }
}

export function initThemeToggle(): void {
  syncButtons(currentTheme());
  if (window.__lmThemeToggle) return;
  window.__lmThemeToggle = true;

  document.addEventListener('astro:after-swap', () => syncButtons(currentTheme()));
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target?.closest('[data-theme-toggle]')) return;
    const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* storage unavailable — the choice still applies, and BaseLayout carries it across swaps */
    }
    syncButtons(next);
  });
}
