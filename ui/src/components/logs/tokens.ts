import type { LogsLevel } from '@/lib/api-client';

/**
 * Calm-density design tokens for the logs surface.
 *
 * Strings only -- no runtime cost. Components import these instead of
 * duplicating Tailwind utilities. Color values use neutral red/amber/blue/zinc
 * scales tuned for AA contrast on `bg-background` in both light and dark
 * themes.
 */

export interface LevelToken {
  bg: string;
  fg: string;
  border: string;
  dot: string;
}

export const LEVEL_TOKENS: Record<LogsLevel, LevelToken> = {
  error: {
    bg: 'bg-destructive/10',
    fg: 'text-destructive',
    border: 'border-destructive/30',
    dot: 'bg-destructive',
  },
  warn: {
    bg: 'bg-warning/10',
    fg: 'text-warning',
    border: 'border-warning/30',
    dot: 'bg-warning',
  },
  info: {
    bg: 'bg-muted',
    fg: 'text-muted-foreground',
    border: 'border-border',
    dot: 'bg-muted-foreground',
  },
  debug: {
    bg: 'bg-muted',
    fg: 'text-muted-foreground',
    border: 'border-border',
    dot: 'bg-muted-foreground',
  },
};

export const ROW_DENSITY = {
  compact: 'h-8 text-[12px]',
  cozy: 'h-10 text-[13px]',
} as const;

export type RowDensity = keyof typeof ROW_DENSITY;

export const PANEL_CHROME = 'border-border bg-background';

export const PANEL_CHROME_RIGHT = 'border-r border-border bg-background';
export const PANEL_CHROME_LEFT = 'border-l border-border bg-background';

/** Mono numerics for timestamp / latency columns. */
export const MONO_NUMERIC = 'font-mono tabular-nums';

/** Subtle row hover/selected feedback. */
export const ROW_INTERACTIVE =
  'transition-colors hover:bg-muted/40 data-[selected=true]:bg-muted/60';

/** Calm focus ring used across logs interactive elements. */
export const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background';
