/**
 * Error Log Item Component
 * Individual log entry in the list view - shows status code, model, endpoint, time
 */

import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Clock } from 'lucide-react';
import { ProviderIcon } from '@/components/shared/provider-icon';
import { parseFilename, formatRelativeTime } from '@/lib/error-log-parser';
import type { ErrorLogItemProps } from './types';

/** Get status badge color based on HTTP status code */
function getStatusColor(code?: number): string {
  if (!code) return 'bg-muted text-muted-foreground';
  if (code === 429) return 'bg-warning/10 text-warning';
  if (code >= 500) return 'bg-destructive/10 text-destructive';
  if (code >= 400) return 'bg-warning/10 text-warning';
  return 'bg-muted text-muted-foreground';
}

/** Format model name for display (full name) */
function formatModel(model?: string): string {
  if (!model) return '';
  return model;
}

export function ErrorLogItem({
  name,
  size: _size,
  modified,
  isSelected,
  onClick,
  statusCode,
  model,
}: ErrorLogItemProps) {
  const parsed = useMemo(() => parseFilename(name), [name]);
  const displayModel = useMemo(() => formatModel(model), [model]);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={isSelected ? 'true' : undefined}
      className={cn(
        'flex w-full items-center gap-3 px-4 py-2.5 text-left outline-none transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
        isSelected && 'lg:bg-muted'
      )}
    >
      {/* Status Badge - prominent */}
      <span
        className={cn(
          'shrink-0 text-[11px] font-bold px-1.5 py-0.5 rounded min-w-[32px] text-center',
          getStatusColor(statusCode)
        )}
      >
        {statusCode || '???'}
      </span>

      {/* Provider Icon */}
      <ProviderIcon
        provider={parsed.provider}
        size={18}
        withBackground={true}
        className="shrink-0"
      />

      {/* Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Row 1: Endpoint */}
        <span className="truncate text-sm font-medium text-foreground">
          {parsed.endpoint || 'unknown'}
        </span>
        {/* Row 2: Model (full name) */}
        {displayModel && (
          <span className="truncate text-xs text-muted-foreground" title={displayModel}>
            {displayModel}
          </span>
        )}
        {/* Row 3: Time */}
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="w-2.5 h-2.5" />
          <span>{formatRelativeTime(modified)}</span>
        </div>
      </div>
    </button>
  );
}
