/**
 * Light/dark toggle. Delegated on `document` so the button keeps working after
 * Astro client-side navigations swap the header.
 */
type Theme = 'light' | 'dark';
const KEY = 'theme';
let initialised = false;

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
  document.addEventListener('astro:after-swap', () => syncButtons(currentTheme()));
  if (initialised) return;
  initialised = true;

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target?.closest('[data-theme-toggle]')) return;
    const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* storage unavailable — the choice still applies for this page view */
    }
    syncButtons(next);
  });
}
