import { copyToClipboard } from '@/lib/clipboard';
import { RefreshCw, Terminal } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import type { HealthReport } from '@/hooks/use-health';
import { useNow } from '@/hooks/use-now';
import { cn } from '@/lib/utils';

interface HealthSummaryProps {
  summary: HealthReport['summary'];
  lastScan: number;
  isRefreshing: boolean;
  onRefresh: () => void;
}

function formatScanAge(
  timestamp: number,
  now: number,
  t: (key: string, options?: Record<string, unknown>) => string
): string {
  const seconds = Math.max(0, Math.floor((now - timestamp) / 1000));
  if (seconds < 5) return t('health.justNow');
  if (seconds < 60) return t('health.secondsAgo', { count: seconds });
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return t('health.minutesAgo', { count: minutes });
  return t('health.hoursAgo', { count: Math.floor(minutes / 60) });
}

export function HealthSummary({ summary, lastScan, isRefreshing, onRefresh }: HealthSummaryProps) {
  const { t } = useTranslation();
  const now = useNow(1000);
  const issues = summary.errors + summary.warnings;

  const copyDoctorCommand = async () => {
    if (await copyToClipboard('ccs doctor')) toast.success(t('health.copied'));
  };

  const figures = [
    { label: t('health.errors'), value: summary.errors, tone: 'text-destructive' },
    { label: t('health.warnings'), value: summary.warnings, tone: 'text-warning' },
    { label: t('health.passed'), value: summary.passed, tone: '' },
    { label: t('health.info'), value: summary.info, tone: '' },
  ];

  return (
    <section className="overflow-hidden rounded-lg border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className={cn(
              'size-2.5 shrink-0 rounded-full',
              summary.errors > 0 ? 'bg-destructive' : issues > 0 ? 'bg-warning' : 'bg-success'
            )}
          />
          <div>
            <h2 className="text-base font-semibold">
              {issues > 0
                ? t('health.issuesDetected', { count: issues })
                : t('health.systemOptimal')}
            </h2>
            <p className="text-xs tabular-nums text-muted-foreground">
              {t('health.lastScanAt', { time: formatScanAge(lastScan, now, t) })}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => void copyDoctorCommand()}>
            <Terminal />
            {t('health.runInTerminal')}
          </Button>
          <Button variant="outline" size="sm" onClick={onRefresh} disabled={isRefreshing}>
            <RefreshCw className={cn(isRefreshing && 'animate-spin')} />
            {t('health.refresh')}
          </Button>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-px border-t bg-border sm:grid-cols-4">
        {figures.map((figure) => (
          <div key={figure.label} className="bg-card px-4 py-2.5">
            <dt className="text-xs text-muted-foreground">{figure.label}</dt>
            <dd
              className={cn('text-xl font-semibold leading-tight', figure.value > 0 && figure.tone)}
            >
              {figure.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
