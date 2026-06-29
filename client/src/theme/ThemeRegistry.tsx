'use client';

import * as React from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#4f46e5' },
    secondary: { main: '#0ea5e9' },
    background: { default: '#f1f5f9' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily:
      'var(--font-geist-sans), system-ui, -apple-system, sans-serif',
    h4: { fontWeight: 700 },
    h6: { fontWeight: 600 },
  },
});

/**
 * Wraps the app in MUI's Emotion cache provider (required for the Next.js App
 * Router so styles are injected correctly during SSR) plus the theme.
 */
export default function ThemeRegistry({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppRouterCacheProvider options={{ key: 'mui' }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
