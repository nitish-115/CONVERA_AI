import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

const KEY = 'convera-theme';

function readSaved(): Theme | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : null;
  } catch {
    return null;
  }
}

function systemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function getTheme(): Theme {
  const current = document.documentElement.dataset.theme;
  if (current === 'light' || current === 'dark') return current;
  return readSaved() ?? systemTheme();
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* private mode: the choice just will not be remembered */
  }
  window.dispatchEvent(new CustomEvent('convera-theme', { detail: theme }));
}

/** Call once before rendering. index.html already sets it before first paint; this is the safety net. */
export function initTheme() {
  document.documentElement.dataset.theme = readSaved() ?? systemTheme();
}

export function useTheme() {
  const [theme, setState] = useState<Theme>(() => getTheme());

  useEffect(() => {
    const onChange = (e: Event) => setState((e as CustomEvent<Theme>).detail);
    window.addEventListener('convera-theme', onChange);
    return () => window.removeEventListener('convera-theme', onChange);
  }, []);

  const toggle = useCallback(() => setTheme(getTheme() === 'dark' ? 'light' : 'dark'), []);

  return { theme, isDark: theme === 'dark', toggle };
}
