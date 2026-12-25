/**
 * Session Stats Card Component
 *
 * Displays session usage metrics including active sessions, average duration,
 * and session cost breakdown. Respects privacy mode to blur sensitive data.
 */

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { PaginatedSessions } from '@/hooks/use-usage';
import { cn } from '@/lib/utils';
import { formatCompactNumber, formatUsd } from '@/lib/format';
import { formatDistanceToNow } from 'date-fns';
import { usePrivacy, PRIVACY_BLUR_CLASS } from '@/contexts/privacy-context';
import { getProjectDisplayName } from './project-name-utils';
import { useTranslation } from 'react-i18next';

interface SessionStatsCardProps {
  data: PaginatedSessions | undefined;
  isLoading?: boolean;
  className?: string;
}

export function SessionStatsCard({ data, isLoading, className }: SessionStatsCardProps) {
  const { privacyMode } = usePrivacy();
  const { t } = useTranslation();

  const stats = useMemo(() => {
    if (!data?.sessions || data.sessions.length === 0) return null;

    const sessions = data.sessions;
    const totalSessions = data.total;
    const sampledSessions = sessions.length;
    const hasPartialSample = data.hasMore || data.offset > 0;

    // Calculate total cost for visible sessions
    const totalCost = sessions.reduce((sum, s) => sum + s.cost, 0);
    const avgCost = totalCost / sessions.length;

    return {
      displayedSessions: hasPartialSample ? sampledSessions : totalSessions,
      totalSessions,
      avgCost,
      hasPartialSample,
      recentSessions: sessions.slice(0, 5),
    };
  }, [data]);

  if (isLoading) {
    return (
      <Card className={cn('flex flex-col h-full min-h-0 overflow-hidden gap-0 py-0', className)}>
        <CardHeader className="px-3 py-2">
          <Skeleton className="h-5 w-32" />
        </CardHeader>
        <CardContent className="px-3 pb-3 pt-0 flex-1">
          <Skeleton className="h-full w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!stats) {
    return (
      <Card className={cn('flex flex-col h-full min-h-0 overflow-hidden gap-0 py-0', className)}>
        <CardHeader className="px-3 py-2">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            {t('analytics.sessions')}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-3 pb-3 pt-0 flex-1 flex items-center justify-center">
          <p className="text-sm text-muted-foreground text-center">
            {t('analyticsCards.noSessionData')}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <section aria-labelledby="session-stats" className={cn('rounded-lg border bg-card', className)}>
      <h2 id="session-stats" className="border-b px-4 py-3 text-base font-semibold">
        {t('analytics.sessions')}
      </h2>
      <div className="space-y-4 px-4 py-3">
        <dl className="grid grid-cols-2 gap-4">
          <div>
            <dt className="text-xs text-muted-foreground">
              {stats.hasPartialSample ? 'Sampled Sessions' : 'Total Sessions'}
            </dt>
            <dd className="text-2xl font-semibold leading-tight">{stats.displayedSessions}</dd>
            {stats.hasPartialSample && (
              <dd className="text-xs text-muted-foreground">{stats.totalSessions} total</dd>
            )}
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">
              {stats.hasPartialSample ? 'Recent Avg Cost' : 'Avg Cost/Session'}
            </dt>
            <dd
              className={cn(
                'text-2xl font-semibold leading-tight',
                privacyMode && PRIVACY_BLUR_CLASS
              )}
            >
              {formatUsd(stats.avgCost)}
            </dd>
          </div>
        </dl>

        <ul className="divide-y border-t">
          {stats.recentSessions.map((session) => (
            <li key={session.sessionId} className="flex items-center gap-3 py-2 text-xs">
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5">
                  <span className="truncate font-medium" title={session.projectPath}>
                    {getProjectDisplayName(session.projectPath)}
                  </span>
                  {(session.target ?? 'claude') !== 'claude' && (
                    <span className="shrink-0 rounded bg-muted px-1 text-[11px] text-muted-foreground">
                      {session.target}
                    </span>
                  )}
                </p>
                <p className="text-muted-foreground">
                  {formatDistanceToNow(new Date(session.lastActivity), { addSuffix: true })}
                </p>
              </div>
              <div
                className={cn(
                  'shrink-0 text-right tabular-nums',
                  privacyMode && PRIVACY_BLUR_CLASS
                )}
              >
                <p className="font-medium">{formatUsd(session.cost)}</p>
                <p className="text-muted-foreground">
                  {formatCompactNumber(
                    session.tokens ?? session.inputTokens + session.outputTokens
                  )}{' '}
                  toks
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
