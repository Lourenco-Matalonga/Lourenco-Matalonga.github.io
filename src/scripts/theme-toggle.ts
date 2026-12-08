/**
 * Dark/light toggle. Dark is the default; the button switches the light theme on and off.
 * Delegated on `document` so it keeps working after Astro client-side navigations swap the
 * header.
 *
 * The init guard lives on `window` (not module scope), so even if this module is evaluated
 * twice (duplicate bundles, HMR) the listeners are only ever bound once per page lifetime.
 */
type Theme = 'light' | 'dark';
const KEY = 'theme-v2';
const THEME_COLOR: Readonly<Record<Theme, string>> = { dark: '#06070A', light: '#FAFAFB' };

declare global {
  interface Window {
    __lmThemeToggle?: boolean;
  }
}

function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

function sync(theme: Theme): void {
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]')) {
    button.setAttribute('aria-pressed', String(theme === 'light'));
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
}

export function initThemeToggle(): void {
  sync(currentTheme());
  if (window.__lmThemeToggle) return;
  window.__lmThemeToggle = true;

  document.addEventListener('astro:after-swap', () => sync(currentTheme()));
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target?.closest('[data-theme-toggle]')) return;
    const next: Theme = currentTheme() === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try {
      if (next === 'light') localStorage.setItem(KEY, next);
      else localStorage.removeItem(KEY);
    } catch {
      /* storage unavailable: the choice still applies, and BaseLayout carries it across swaps */
    }
    sync(next);
  });
}
