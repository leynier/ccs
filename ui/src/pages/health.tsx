import { useTranslation } from 'react-i18next';
import { HealthCheckRow, HealthGroupList, HealthSummary } from '@/components/health';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useHealth } from '@/hooks/use-health';

const SEVERITY = { error: 0, warning: 1, info: 2, ok: 3 } as const;

export function HealthPage() {
  const { t } = useTranslation();
  const { data, isLoading, isFetching, refetch, dataUpdatedAt } = useHealth();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-5 p-4 sm:p-6" aria-busy="true">
        <Skeleton className="h-32 w-full rounded-lg" />
        <Skeleton className="h-48 w-full rounded-lg" />
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-sm text-muted-foreground">{t('health.loadFailed')}</p>
        <Button variant="outline" onClick={() => void refetch()}>
          {t('health.refresh')}
        </Button>
      </div>
    );
  }

  const issues = data.checks
    .filter((check) => check.status === 'error' || check.status === 'warning')
    .sort((a, b) => SEVERITY[a.status] - SEVERITY[b.status]);

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <HealthSummary
        summary={data.summary}
        lastScan={dataUpdatedAt}
        isRefreshing={isFetching}
        onRefresh={() => void refetch()}
      />

      {issues.length > 0 && (
        <section aria-labelledby="health-issues" className="space-y-2">
          <h2 id="health-issues" className="text-sm font-semibold">
            {t('health.attentionRequired')}
          </h2>
          <ul className="divide-y rounded-lg border bg-card">
            {issues.map((check) => (
              <HealthCheckRow key={check.id} check={check} />
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="health-all" className="space-y-2">
        <h2 id="health-all" className="text-sm font-semibold">
          {t('health.environmentAudit')}
        </h2>
        <HealthGroupList groups={data.groups} />
      </section>
    </div>
  );
}
