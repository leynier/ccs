import type { ReactNode } from 'react';
import { HelpCircle, RefreshCw, Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface LogsHeaderStats {
  entries: number;
  traces: number;
  errors: number;
}

export interface LogsHeaderProps {
  isFetching: boolean;
  hasError: boolean;
  capturedCount: number;
  stats?: LogsHeaderStats;
  /** View switcher, rendered first in the row. */
  tabs?: ReactNode;
  onRefresh: () => void;
  onOpenSettings: () => void;
  onOpenShortcuts: () => void;
}

/** One row: view switcher, stream state and actions. Height here is height taken from the log. */
export function LogsHeader({
  isFetching,
  hasError,
  capturedCount,
  stats,
  tabs,
  onRefresh,
  onOpenSettings,
  onOpenShortcuts,
}: LogsHeaderProps) {
  const { t } = useTranslation();
  const errors = stats?.errors ?? 0;

  return (
    <div className="flex min-h-11 shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-b bg-card px-3 py-1.5">
      {tabs}
      <div
        className={cn(
          'flex min-w-0 flex-1 flex-wrap items-center gap-x-3 text-xs tabular-nums text-muted-foreground',
          !hasError && 'max-[359px]:hidden'
        )}
      >
        {/* A background poll is not news, so only a lost connection changes the label. */}
        <span role="status" className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={cn('size-2 rounded-full', hasError ? 'bg-destructive' : 'bg-success')}
          />
          {hasError ? t('logsPage.disconnected') : t('logsPage.live')}
        </span>
        <span className="max-sm:hidden">
          {t('logsPage.summary', { entries: capturedCount, traces: stats?.traces ?? 0 })}
        </span>
        {errors > 0 && (
          <span className="font-medium text-destructive">
            {t('logsPage.errors', { count: errors })}
          </span>
        )}
      </div>
      <div className="ml-auto flex items-center gap-0.5">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onRefresh}
          aria-label="Refresh logs"
          title="Refresh logs"
        >
          <RefreshCw className={cn(isFetching && 'animate-spin')} aria-hidden="true" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onOpenShortcuts}
          aria-label="Show keyboard shortcuts"
          title="Keyboard shortcuts (?)"
          className="max-sm:hidden"
        >
          <HelpCircle aria-hidden="true" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onOpenSettings}
          aria-label="Open logging settings"
          title="Logging settings"
        >
          <Settings aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
