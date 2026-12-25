/**
 * CLIProxy Stats Card Component
 *
 * Requests that went through the proxy, their success rate and the models used.
 */

import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Skeleton } from '@/components/ui/skeleton';
import { useCliproxyStats, useCliproxyStatus } from '@/hooks/use-cliproxy-stats';
import { formatCompactNumber } from '@/lib/format';
import { cn } from '@/lib/utils';

interface CliproxyStatsCardProps {
  className?: string;
  isLoading?: boolean; // External loading state from parent (for synchronized loading UI)
}

const MAX_MODELS = 5;

export function CliproxyStatsCard({
  className,
  isLoading: externalLoading,
}: CliproxyStatsCardProps) {
  const { data: status, isLoading: statusLoading } = useCliproxyStatus();
  const { data: stats, isLoading: statsLoading, error } = useCliproxyStats(status?.running);
  const { t } = useTranslation();

  const isLoading = externalLoading || statusLoading || (status?.running && statsLoading);
  const total = stats?.totalRequests ?? 0;
  const failed = stats?.failureCount ?? 0;
  const successRate = total > 0 ? Math.round(((total - failed) / total) * 1000) / 10 : null;
  const models = Object.entries(stats?.requestsByModel ?? {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_MODELS);
  const maxRequests = models[0]?.[1] ?? 1;

  let body: ReactNode;
  if (isLoading) {
    body = (
      <div className="space-y-3">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  } else if (!status?.running) {
    body = (
      <p className="text-sm text-muted-foreground">
        {t('cliproxyStatsOverview.noActiveSessionHint')}
      </p>
    );
  } else if (error) {
    body = <p className="text-sm text-destructive">{error.message}</p>;
  } else {
    body = (
      <>
        <p className="text-2xl font-semibold leading-tight">{formatCompactNumber(total)}</p>
        <p className="text-xs tabular-nums text-muted-foreground">
          {successRate !== null && `${t('analytics.succeeded', { percent: successRate })}, `}
          <span className={cn(failed > 0 && 'text-destructive')}>
            {failed > 0
              ? t('analytics.requestsFailed', { count: failed })
              : t('analytics.requestsAllOk')}
          </span>
        </p>
        {models.length > 0 && (
          <ul className="mt-4 space-y-2.5">
            {models.map(([model, count]) => (
              <li key={model}>
                <div className="flex items-baseline justify-between gap-3 text-xs">
                  <span className="truncate" title={model}>
                    {model}
                  </span>
                  <span className="shrink-0 tabular-nums text-muted-foreground">
                    {count.toLocaleString()}
                  </span>
                </div>
                <div className="mt-1 h-1.5">
                  <div
                    className="h-full rounded-r-sm"
                    style={{
                      width: `${(count / maxRequests) * 100}%`,
                      backgroundColor: 'var(--chart-1)',
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </>
    );
  }

  return (
    <section
      aria-labelledby="proxy-requests"
      className={cn('rounded-lg border bg-card', className)}
    >
      <h2 id="proxy-requests" className="border-b px-4 py-3 text-base font-semibold">
        {t('analytics.proxyRequests')}
      </h2>
      <div className="px-4 py-3">{body}</div>
    </section>
  );
}
