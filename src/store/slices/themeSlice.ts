import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type ThemeMode = 'dark' | 'light';

export interface ThemeState {
  theme: ThemeMode;
}

const initialState: ThemeState = {
  theme: 'dark',
};

function applyThemeClass(theme: ThemeMode) {
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }
}

export const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<ThemeMode>) => {
      state.theme = action.payload;
      try {
        if (typeof window !== 'undefined') {
          localStorage.setItem('yt_seo_theme', action.payload);
        }
      } catch {
        // Ignore storage errors
      }
      applyThemeClass(action.payload);
    },
    toggleTheme: (state) => {
      const nextTheme: ThemeMode = state.theme === 'dark' ? 'light' : 'dark';
      state.theme = nextTheme;
      try {
        if (typeof window !== 'undefined') {
          localStorage.setItem('yt_seo_theme', nextTheme);
        }
      } catch {
        // Ignore storage errors
      }
      applyThemeClass(nextTheme);
    },
    initTheme: (state) => {
      try {
        if (typeof window !== 'undefined') {
          const stored = localStorage.getItem('yt_seo_theme') as ThemeMode | null;
          if (stored === 'light' || stored === 'dark') {
            state.theme = stored;
            applyThemeClass(stored);
            return;
          }
        }
      } catch {
        // Ignore storage errors
      }
      state.theme = 'dark';
      applyThemeClass('dark');
    },
  },
});

export const { setTheme, toggleTheme, initTheme } = themeSlice.actions;
export default themeSlice.reducer;
