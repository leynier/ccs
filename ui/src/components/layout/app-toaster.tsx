import type { CSSProperties } from 'react';
import { Toaster } from 'sonner';
import { useTheme } from '@/hooks/use-theme';

/** Toasts follow the dashboard theme; Sonner defaults to light otherwise. */
export function AppToaster() {
  const { isDark } = useTheme();

  return (
    <Toaster
      theme={isDark ? 'dark' : 'light'}
      position="bottom-right"
      closeButton
      style={
        {
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
        } as CSSProperties
      }
    />
  );
}
