import { createContext, useContext } from 'react';

export type Theme = 'light' | 'dark';

export type ThemeContextValue = {
  theme: Theme;
  /** Switch theme. Pass the click point to start the circular reveal there. */
  toggleTheme: (origin?: { x: number; y: number }) => void;
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}

export const THEME_STORAGE_KEY = 'infin8-theme';
export const THEME_COLORS: Record<Theme, string> = { dark: '#03161A', light: '#EEF5F4' };
