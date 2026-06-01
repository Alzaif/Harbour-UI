import { useCallback, useEffect, useState } from 'react';

export interface HarbourHomeTheme {
  readonly accent: string;
  readonly background: string;
}

const STORAGE_KEY = 'harbour-home-theme-v1';

export const DEFAULT_HOME_THEME: HarbourHomeTheme = {
  accent: '#5cabca',
  background: '#0d1117',
};

const PRESET_SWATCHES = [
  '#ff6b9d',
  '#c56cf0',
  '#7c6cf0',
  '#5cabca',
  '#4fd1c5',
  '#6ee7a8',
  '#facc15',
  '#fb923c',
  '#f87171',
  '#94a3b8',
  '#64748b',
  '#334155',
  '#1e293b',
  '#0f172a',
  '#000000',
  '#ffffff',
] as const;

function isValidHex(hex: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(hex);
}

function loadTheme(): HarbourHomeTheme {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_HOME_THEME;
    const parsed = JSON.parse(raw) as Partial<HarbourHomeTheme>;
    return {
      accent: parsed.accent && isValidHex(parsed.accent) ? parsed.accent : DEFAULT_HOME_THEME.accent,
      background:
        parsed.background && isValidHex(parsed.background)
          ? parsed.background
          : DEFAULT_HOME_THEME.background,
    };
  } catch {
    return DEFAULT_HOME_THEME;
  }
}

function applyTheme(theme: HarbourHomeTheme): void {
  const root = document.documentElement;
  root.style.setProperty('--harbour-home-accent', theme.accent);
  root.style.setProperty('--harbour-home-bg', theme.background);
  root.style.setProperty('--harbour-home-accent-muted', `${theme.accent}22`);
  root.style.setProperty('--harbour-home-accent-dim', `${theme.accent}44`);
}

export function useHarbourHomeTheme() {
  const [theme, setThemeState] = useState<HarbourHomeTheme>(() => loadTheme());

  useEffect(() => {
    applyTheme(theme);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(theme));
  }, [theme]);

  const setAccent = useCallback((accent: string) => {
    if (!isValidHex(accent)) return;
    setThemeState((t) => ({ ...t, accent }));
  }, []);

  const setBackground = useCallback((background: string) => {
    if (!isValidHex(background)) return;
    setThemeState((t) => ({ ...t, background }));
  }, []);

  const resetTheme = useCallback(() => {
    setThemeState(DEFAULT_HOME_THEME);
  }, []);

  return {
    theme,
    presets: PRESET_SWATCHES,
    setAccent,
    setBackground,
    resetTheme,
  };
}
