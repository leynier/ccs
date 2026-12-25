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
      onClick={onClick}
      className={cn(
        'w-full px-2.5 py-2 flex items-center gap-2 text-left transition-colors',
        'hover:bg-muted/40 border-l-[3px]',
        isSelected ? 'bg-muted/50 border-l-red-500' : 'border-l-transparent'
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
        <span className="text-[11px] font-medium text-foreground truncate">
          {parsed.endpoint || 'unknown'}
        </span>
        {/* Row 2: Model (full name) */}
        {displayModel && (
          <span className="text-[11px] text-muted-foreground truncate" title={displayModel}>
            {displayModel}
          </span>
        )}
        {/* Row 3: Time */}
        <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
          <Clock className="w-2.5 h-2.5" />
          <span>{formatRelativeTime(modified)}</span>
        </div>
      </div>
    </button>
  );
}
