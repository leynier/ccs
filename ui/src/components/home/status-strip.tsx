import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Skeleton } from '@/components/ui/skeleton';
import { useProxyStatus } from '@/hooks/use-cliproxy';
import { useOverview } from '@/hooks/use-overview';
import { cn } from '@/lib/utils';

type Tone = 'neutral' | 'success' | 'warning' | 'destructive';

const TONE_DOT: Record<Exclude<Tone, 'neutral'>, string> = {
  success: 'bg-success',
  warning: 'bg-warning',
  destructive: 'bg-destructive',
};

function StatusCell({
  to,
  label,
  value,
  detail,
  tone = 'neutral',
}: {
  to: string;
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  tone?: Tone;
}) {
  return (
    <Link
      to={to}
      className="min-w-0 bg-card px-4 py-3 outline-none transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
    >
      <p className="truncate text-xs text-muted-foreground">{label}</p>
      <div className="mt-0.5 flex min-h-6 items-center gap-2 text-base font-semibold tabular-nums max-sm:text-sm">
        {tone !== 'neutral' && (
          <span aria-hidden className={cn('size-2 shrink-0 rounded-full', TONE_DOT[tone])} />
        )}
        <span className="min-w-0 leading-tight wrap-anywhere">{value}</span>
      </div>
      <p className="min-h-4 text-xs tabular-nums text-muted-foreground">{detail}</p>
    </Link>
  );
}

const HEALTH = {
  ok: { tone: 'success', key: 'homeStatus.healthOk' },
  warning: { tone: 'warning', key: 'homeStatus.healthWarning' },
  error: { tone: 'destructive', key: 'homeStatus.healthError' },
} as const;

export function StatusStrip() {
  const { t } = useTranslation();
  const { data: overview, isLoading } = useOverview();
  const { data: proxy } = useProxyStatus();

  // The overview runs the health checks and can take seconds, so each cell fills in on its own.
  const pending = isLoading ? <Skeleton className="h-5 w-20" /> : '–';
  const health = overview?.health ? HEALTH[overview.health.status] : null;

  return (
    <nav
      aria-label={t('homeStatus.label')}
      className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border lg:grid-cols-4"
    >
      <StatusCell
        to="/cliproxy"
        label={t('homeStatus.proxy')}
        value={proxy ? (proxy.running ? t('homeStatus.running') : t('homeStatus.stopped')) : '–'}
        tone={proxy ? (proxy.running ? 'success' : 'destructive') : 'neutral'}
        detail={
          proxy?.running
            ? proxy.port && t('homeStatus.port', { port: proxy.port })
            : proxy && t('homeStatus.startProxy')
        }
      />
      <StatusCell
        to="/health"
        label={t('home.health')}
        value={health ? t(health.key) : pending}
        tone={health?.tone}
        detail={
          overview?.health &&
          t('homeStatus.healthPassed', {
            passed: overview.health.passed,
            total: overview.health.total,
          })
        }
      />
      <StatusCell
        to="/providers"
        label={t('home.profiles')}
        value={overview?.profiles ?? pending}
        detail={t('homeStatus.profilesHint')}
      />
      <StatusCell
        to="/updates"
        label={t('homeStatus.version')}
        value={overview?.version ?? pending}
      />
    </nav>
  );
}
