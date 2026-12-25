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
  compact: 'text-[12px] @max-[479px]:py-1.5 @[480px]:h-8',
  cozy: 'text-[13px] @max-[479px]:py-2.5 @[480px]:h-10',
} as const;

/**
 * Below 480px of list width a row stacks: time, level, module and latency on
 * the first line, the message under them with room for two lines.
 */
export const ROW_LAYOUT = 'flex items-center gap-x-3 gap-y-1 @max-[479px]:flex-wrap';
export const CELL_MODULE =
  'min-w-0 truncate text-[12px] font-medium text-foreground/80 @max-[479px]:flex-1 @min-[480px]:@max-[639px]:hidden @[640px]:w-[104px] @[640px]:shrink-0';
export const CELL_MESSAGE =
  'flex min-w-0 flex-1 items-center gap-2 text-[13px] text-foreground/90 @max-[479px]:order-last @max-[479px]:basis-full';
export const MESSAGE_TEXT =
  'min-w-0 @max-[479px]:line-clamp-2 @max-[479px]:wrap-anywhere @[480px]:truncate';
export const CELL_LATENCY =
  'shrink-0 truncate text-right text-[12px] text-muted-foreground @[480px]:w-[64px]';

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
