/**
 * Tab Content Components for Error Logs Monitor
 * OverviewTab, HeadersTab, BodyTab, RawTab
 */

import { ScrollArea } from '@/components/ui/scroll-area';
import { Info, Clock, Cpu, AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import {
  getErrorTypeLabel,
  formatQuotaResetDelay,
  formatQuotaResetTimestamp,
  type ParsedErrorLog,
} from '@/lib/error-log-parser';
import { StatusBadge } from './ui-primitives';

/** Overview tab content */
export function OverviewTab({ parsed }: { parsed: ParsedErrorLog }) {
  const { t } = useTranslation();
  const quotaResetDisplay =
    formatQuotaResetDelay(parsed.quotaResetDelay) ||
    formatQuotaResetTimestamp(parsed.quotaResetTimestamp);
  const na = t('errorLogs.na');

  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-4">
        {/* Status row */}
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge code={parsed.statusCode} />
          <span className="text-sm font-medium">{parsed.statusText}</span>
          <span className="text-xs text-muted-foreground px-2 py-0.5 rounded bg-muted/50">
            {getErrorTypeLabel(parsed.errorType)}
          </span>
        </div>

        {/* Model info - prominent display */}
        {parsed.model && (
          <div className="flex items-center gap-2.5 p-3 rounded-lg bg-muted border border-border">
            <Cpu className="w-4 h-4 text-muted-foreground shrink-0" />
            <div className="text-sm">
              <span className="text-muted-foreground">{t('errorLogs.modelLabel')}</span>
              <span className="font-semibold text-muted-foreground">{parsed.model}</span>
            </div>
          </div>
        )}

        {/* Quota reset info for 429 errors */}
        {parsed.errorType === 'rate_limit' && quotaResetDisplay && (
          <div className="flex items-center gap-2.5 p-3 rounded-lg bg-warning/10 border border-warning/20">
            <Clock className="w-4 h-4 text-warning shrink-0" />
            <div className="text-sm">
              <span className="text-muted-foreground">{t('errorLogs.quotaResetsIn')}</span>
              <span className="font-semibold text-warning">{quotaResetDisplay}</span>
            </div>
          </div>
        )}

        {/* Key metrics grid */}
        <div className="grid grid-cols-2 gap-3 text-xs xl:grid-cols-4">
          <div className="p-2.5 rounded bg-muted/30 border border-border/50">
            <div className="text-muted-foreground mb-1">{t('errorLogs.method')}</div>
            <div className="font-medium">{parsed.method || na}</div>
          </div>
          <div className="p-2.5 rounded bg-muted/30 border border-border/50">
            <div className="text-muted-foreground mb-1">{t('errorLogs.provider')}</div>
            <div className="font-medium">{parsed.provider || na}</div>
          </div>
          <div className="p-2.5 rounded bg-muted/30 border border-border/50">
            <div className="text-muted-foreground mb-1">{t('errorLogs.version')}</div>
            <div className="font-medium">{parsed.version || na}</div>
          </div>
          <div className="p-2.5 rounded bg-muted/30 border border-border/50">
            <div className="text-muted-foreground mb-1">{t('errorLogs.endpoint')}</div>
            <div className="break-words font-medium" title={parsed.endpoint}>
              {parsed.endpoint || na}
            </div>
          </div>
        </div>

        {/* URL */}
        <div className="text-xs">
          <div className="text-muted-foreground mb-1.5">{t('errorLogs.url')}</div>
          <div className="font-mono p-2.5 rounded bg-muted/30 border border-border/50 break-all leading-relaxed">
            {parsed.url || na}
          </div>
        </div>

        {/* Timestamp */}
        <div className="text-xs">
          <div className="text-muted-foreground mb-1.5">{t('errorLogs.timestamp')}</div>
          <div className="font-mono">{parsed.timestamp || na}</div>
        </div>

        {/* Actionable suggestion based on error type */}
        {parsed.errorType !== 'unknown' && (
          <div
            className={cn(
              'flex items-start gap-3 p-3 rounded text-xs',
              parsed.errorType === 'rate_limit'
                ? 'bg-warning/10 border border-warning/20'
                : parsed.errorType === 'auth'
                  ? 'bg-destructive/10 border border-destructive/20'
                  : 'bg-muted border border-border'
            )}
          >
            {parsed.errorType === 'rate_limit' ? (
              <AlertTriangle className="w-4 h-4 mt-0.5 text-warning shrink-0" />
            ) : parsed.errorType === 'auth' ? (
              <AlertTriangle className="w-4 h-4 mt-0.5 text-destructive shrink-0" />
            ) : (
              <Info className="w-4 h-4 mt-0.5 text-muted-foreground shrink-0" />
            )}
            <div
              className={cn(
                'leading-relaxed',
                parsed.errorType === 'rate_limit'
                  ? 'text-warning'
                  : parsed.errorType === 'auth'
                    ? 'text-destructive'
                    : 'text-muted-foreground'
              )}
            >
              {parsed.errorType === 'rate_limit' &&
                (parsed.model
                  ? t('errorLogs.rateLimitedMsg', { model: parsed.model })
                  : t('errorLogs.rateLimitedMsgNoModel'))}
              {parsed.errorType === 'auth' && t('errorLogs.authFailedMsg')}
              {parsed.errorType === 'not_found' && t('errorLogs.notFoundMsg')}
              {parsed.errorType === 'server' && t('errorLogs.serverErrorMsg')}
              {parsed.errorType === 'timeout' && t('errorLogs.timeoutMsg')}
            </div>
          </div>
        )}
      </div>
    </ScrollArea>
  );
}

/** Headers tab content */
export function HeadersTab({ headers }: { headers: Record<string, string> }) {
  const { t } = useTranslation();
  const entries = Object.entries(headers);
  if (entries.length === 0) {
    return <div className="p-4 text-xs text-muted-foreground">{t('errorLogs.noHeaders')}</div>;
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-1">
        {entries.map(([key, value]) => (
          <div
            key={key}
            className="flex flex-col gap-x-3 border-b py-1.5 font-mono text-xs last:border-0 sm:flex-row"
          >
            <span className="text-muted-foreground shrink-0 sm:min-w-[140px]">{key}:</span>
            <span className="break-all">{value}</span>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}

/** JSON/Body tab content */
export function BodyTab({ content, label }: { content: string; label: string }) {
  const { t } = useTranslation();
  if (!content || content.trim() === '') {
    const key = label === 'Request' ? 'errorLogs.noRequestBody' : 'errorLogs.noResponseBody';
    return <div className="p-4 text-xs text-muted-foreground">{t(key)}</div>;
  }

  // Try to format as JSON
  let formatted = content;
  let isJson = false;
  try {
    const parsed = JSON.parse(content);
    formatted = JSON.stringify(parsed, null, 2);
    isJson = true;
  } catch {
    // Not JSON, use as-is
  }

  return (
    <ScrollArea className="h-full">
      <pre
        className={cn(
          'p-4 text-xs font-mono whitespace-pre-wrap break-all leading-relaxed',
          isJson ? 'text-success' : 'text-muted-foreground dark:text-muted-foreground'
        )}
      >
        {formatted}
      </pre>
    </ScrollArea>
  );
}

/** Raw tab content */
export function RawTab({ content }: { content: string }) {
  return (
    <ScrollArea className="h-full">
      <pre className="p-4 text-xs font-mono text-muted-foreground dark:text-muted-foreground whitespace-pre-wrap break-all leading-relaxed">
        {content}
      </pre>
    </ScrollArea>
  );
}
