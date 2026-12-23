/* Theme preference controls and persistence; the head bootstrap applies the same rule before rendering. */
(() => {
  'use strict';
  const root = document.documentElement;
  const key = 'vishal-site-theme';
  const media = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;
  const valid = (value) => value === 'dark' || value === 'light';
  let explicit = null;
  try {
    const stored = window.localStorage.getItem(key);
    if (valid(stored)) explicit = stored;
  } catch (_) { /* Browser privacy settings may prevent storage. */ }

  const preferred = () => explicit || (media && media.matches ? 'dark' : 'light');
  let button = null;
  function apply(theme) {
    root.dataset.theme = theme;
    if (button) {
      button.setAttribute('aria-pressed', String(theme === 'dark'));
      button.title = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    }
  }
  apply(preferred());

  function initialise() {
    button = document.getElementById('theme-toggle');
    if (!button) return;
    button.hidden = false;
    apply(preferred());
    button.addEventListener('click', () => {
      explicit = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { window.localStorage.setItem(key, explicit); } catch (_) {}
      apply(explicit);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialise, { once: true });
  else initialise();

  const onSystemChange = () => { if (!explicit) apply(preferred()); };
  if (media && typeof media.addEventListener === 'function') media.addEventListener('change', onSystemChange);
  else if (media && typeof media.addListener === 'function') media.addListener(onSystemChange);

  // Keep open tabs consistent with a change made elsewhere on the site.
  window.addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) {
      explicit = valid(event.newValue) ? event.newValue : null;
      apply(preferred());
    }
  });
})();
