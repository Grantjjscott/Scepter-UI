(() => {
  const storageKey = document.currentScript.dataset.themeStorage || 'atlas-color-theme';
  const system = matchMedia('(prefers-color-scheme: dark)');
  let preference;
  let toggle;

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'dark' || saved === 'light') preference = saved;
  } catch {
    // The theme remains available when browser storage is disabled.
  }

  function applyTheme() {
    const theme = preference ?? (system.matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = theme;
    toggle?.setAttribute('aria-pressed', String(theme === 'dark'));
    if (toggle?.hasAttribute('data-theme-labels')) {
      const next = theme === 'dark' ? 'Light' : 'Dark';
      toggle.textContent = next + ' mode';
      toggle.setAttribute('aria-label', 'Switch to ' + next.toLowerCase() + ' mode');
    }
  }

  applyTheme();
  system.addEventListener('change', applyTheme);
  document.addEventListener('DOMContentLoaded', () => {
    toggle = document.querySelector('[data-theme-toggle]');
    applyTheme();
    toggle?.addEventListener('click', () => {
      preference = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(storageKey, preference);
      } catch {
        // Apply the choice for this page even when it cannot be saved.
      }
      applyTheme();
    });
  });
})();
