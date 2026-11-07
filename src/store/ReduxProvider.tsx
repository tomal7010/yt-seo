'use client';

import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { store } from './index';
import { initTheme } from './slices/themeSlice';

function ThemeInitializer() {
  useEffect(() => {
    store.dispatch(initTheme());
  }, []);
  return null;
}

interface ReduxProviderProps {
  children: React.ReactNode;
}

export function ReduxProvider({ children }: ReduxProviderProps): React.JSX.Element {
  return (
    <Provider store={store}>
      <ThemeInitializer />
      {children}
    </Provider>
  );
}
