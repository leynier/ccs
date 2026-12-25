import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useIsFetching, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, Pause, Play, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { QuotaMeter } from '@/components/shared/quota-meter';
import { ProviderIcon } from '@/components/shared/provider-icon';
import { PRIVACY_BLUR_CLASS, usePrivacy } from '@/contexts/privacy-context';
import { useCliproxyAuth, usePauseAccount, useResumeAccount } from '@/hooks/use-cliproxy';
import { useAccountQuotas } from '@/hooks/use-cliproxy-stats';
import { useNow } from '@/hooks/use-now';
import type { OAuthAccount } from '@/lib/api-client';
import {
  canTakeRequests,
  formatCountdown,
  getAccountCapacity,
  type AccountCapacity,
  type CapacityState,
  type CapacityWindow,
} from '@/lib/account-capacity';
import { getAccountDisplayLabels } from '@/lib/account-identity';
import { getProviderDisplayName } from '@/lib/provider-config';
import { cn } from '@/lib/utils';

interface BoardRow {
  account: OAuthAccount;
  provider: string;
  capacity: AccountCapacity;
}

const STATE_ORDER: Record<CapacityState, number> = {
  ready: 0,
  low: 1,
  loading: 2,
  unknown: 3,
  exhausted: 4,
  attention: 5,
  paused: 6,
};

const STATE_DOT: Record<CapacityState, string> = {
  ready: 'bg-success',
  low: 'bg-warning',
  exhausted: 'bg-destructive',
  attention: 'bg-warning',
  paused: 'bg-muted-foreground/50',
  loading: 'bg-muted-foreground/50 animate-pulse',
  unknown: 'bg-muted-foreground/50',
};

function windowName(window: CapacityWindow, t: (key: string) => string): string {
  if (window.kind === '5h') return t('capacity.window5h');
  if (window.kind === 'weekly') return t('capacity.windowWeekly');
  return window.label ?? t('capacity.windowQuota');
}

function CapacityRow({ row, now }: { row: BoardRow; now: number }) {
  const { t } = useTranslation();
  const { privacyMode } = usePrivacy();
  const pause = usePauseAccount();
  const resume = useResumeAccount();
  const { account, provider, capacity } = row;
  const { primary, secondary } = getAccountDisplayLabels(
    account.id,
    account.email,
    account.tokenFile,
    account.nickname
  );
  const isPaused = capacity.state === 'paused';
  const countdown = formatCountdown(capacity.availableAt, now);
  const stateLabel =
    capacity.state === 'exhausted' && countdown
      ? t('capacity.backIn', { time: countdown })
      : capacity.state === 'attention'
        ? capacity.issue?.label
        : t(`capacity.${capacity.state}`);
  const toggleLabel = isPaused ? t('capacity.resume') : t('capacity.pause');

  return (
    <li
      className={cn(
        'grid items-center gap-x-5 gap-y-2 px-4 py-3 grid-cols-[minmax(0,1fr)_auto]',
        'lg:grid-cols-[minmax(11rem,15rem)_minmax(0,1fr)_9.5rem_2rem]',
        isPaused && 'opacity-65'
      )}
    >
      <div className={cn('min-w-0', privacyMode && PRIVACY_BLUR_CLASS)}>
        <p className="truncate text-sm font-medium" title={privacyMode ? undefined : primary}>
          {primary}
          {account.isDefault && (
            <span className="ml-2 text-xs font-normal text-muted-foreground">
              {t('capacity.default')}
            </span>
          )}
        </p>
        {secondary && (
          <p
            className="truncate text-xs text-muted-foreground"
            title={privacyMode ? undefined : secondary}
          >
            {secondary}
          </p>
        )}
      </div>

      <div className="order-last col-span-full grid grid-cols-2 gap-x-3 gap-y-1 min-[360px]:grid-cols-3 sm:gap-x-5 lg:order-none lg:col-span-1">
        {capacity.windows.length > 0 ? (
          capacity.windows.map((window) => (
            <QuotaMeter
              key={window.id}
              name={windowName(window, t)}
              remainingPercent={window.remainingPercent}
              exhausted={window.exhausted}
              resetAt={window.resetAt}
              now={now}
            />
          ))
        ) : (
          <p className="col-span-full text-xs text-muted-foreground">
            {capacity.issue?.hint ??
              (capacity.state === 'loading' ? t('capacity.loading') : t('capacity.unknown'))}
          </p>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 text-xs lg:justify-start">
        <span
          aria-hidden
          className={cn('size-2 shrink-0 rounded-full', STATE_DOT[capacity.state])}
        />
        <span className="tabular-nums">{stateLabel}</span>
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground lg:hidden"
          disabled={pause.isPending || resume.isPending}
          aria-label={`${toggleLabel}: ${privacyMode ? provider : primary}`}
          onClick={() => (isPaused ? resume : pause).mutate({ provider, accountId: account.id })}
        >
          {isPaused ? <Play /> : <Pause />}
        </Button>
      </div>

      <Button
        variant="ghost"
        size="icon-sm"
        className="text-muted-foreground max-lg:hidden"
        disabled={pause.isPending || resume.isPending}
        aria-label={`${toggleLabel}: ${privacyMode ? provider : primary}`}
        title={toggleLabel}
        onClick={() => (isPaused ? resume : pause).mutate({ provider, accountId: account.id })}
      >
        {isPaused ? <Play /> : <Pause />}
      </Button>
    </li>
  );
}

/** Which pooled accounts can take a request right now, and when the others return. */
export function CapacityBoard() {
  const { t } = useTranslation();
  const now = useNow();
  const queryClient = useQueryClient();
  const { data, isLoading, error, refetch } = useCliproxyAuth();
  const quotaFetches = useIsFetching({ queryKey: ['account-quota'] });

  const accounts = useMemo(
    () =>
      (data?.authStatus ?? []).flatMap((status) =>
        (status.accounts ?? []).map((account) => ({
          account,
          provider: account.provider || status.provider,
        }))
      ),
    [data?.authStatus]
  );
  const quotas = useAccountQuotas(
    accounts.map(({ account, provider }) => ({ provider, accountId: account.id }))
  );

  const rows: BoardRow[] = accounts.map((entry, index) => ({
    ...entry,
    capacity: getAccountCapacity({
      provider: entry.provider,
      paused: entry.account.paused,
      quota: quotas[index]?.data,
      isLoading: quotas[index]?.isLoading,
    }),
  }));

  if (isLoading) {
    return (
      <div className="space-y-3 rounded-lg border bg-card p-4" aria-busy="true">
        <Skeleton className="h-5 w-56" />
        {[1, 2, 3].map((row) => (
          <Skeleton key={row} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (error || rows.length === 0) {
    return (
      <section className="flex flex-col items-start gap-3 rounded-lg border bg-card p-6">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">
            {error ? t('capacity.loadFailed') : t('capacity.emptyTitle')}
          </h2>
          <p className="max-w-[65ch] text-sm text-muted-foreground">
            {error ? error.message : t('capacity.emptyDescription')}
          </p>
        </div>
        {error ? (
          <Button variant="outline" onClick={() => void refetch()}>
            {t('capacity.retry')}
          </Button>
        ) : (
          <Button asChild>
            <Link to="/cliproxy">{t('capacity.connect')}</Link>
          </Button>
        )}
      </section>
    );
  }

  const readyCount = rows.filter((row) => canTakeRequests(row.capacity)).length;
  const nextReset = rows
    .map((row) => row.capacity.availableAt)
    .filter((value): value is string => formatCountdown(value, now) !== null)
    .sort((a, b) => Date.parse(a) - Date.parse(b))[0];
  const nextResetIn = formatCountdown(nextReset ?? null, now);

  const providers = [...new Set(rows.map((row) => row.provider))].map((provider) => ({
    provider,
    rows: rows
      .filter((row) => row.provider === provider)
      .sort((a, b) => STATE_ORDER[a.capacity.state] - STATE_ORDER[b.capacity.state]),
  }));

  return (
    <section aria-labelledby="capacity-title" className="rounded-lg border bg-card">
      <header className="flex items-start justify-between gap-x-3 border-b px-4 py-3 sm:items-center">
        <div className="min-w-0">
          <h2 id="capacity-title" className="text-base font-semibold">
            {t('capacity.title')}
          </h2>
          <p className="text-sm tabular-nums text-muted-foreground">
            {t('capacity.summary', { ready: readyCount, total: rows.length })}
            {nextResetIn && `. ${t('capacity.nextReset', { time: nextResetIn })}`}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t('capacity.refresh')}
            title={t('capacity.refresh')}
            disabled={quotaFetches > 0}
            onClick={() => void queryClient.invalidateQueries({ queryKey: ['account-quota'] })}
          >
            <RefreshCw className={cn(quotaFetches > 0 && 'animate-spin')} />
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link to="/cliproxy">
              <span className="max-sm:sr-only">{t('capacity.manage')}</span>
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </header>
      {providers.map((group) => (
        <div key={group.provider} className="border-b last:border-b-0">
          <div className="flex items-center gap-2 bg-muted/50 px-4 py-1.5 text-xs">
            <ProviderIcon provider={group.provider} size={18} withBackground />
            <h3 className="font-medium">{getProviderDisplayName(group.provider)}</h3>
            <span className="tabular-nums text-muted-foreground">
              {t('capacity.providerReady', {
                ready: group.rows.filter((row) => canTakeRequests(row.capacity)).length,
                total: group.rows.length,
              })}
            </span>
          </div>
          <ul className="divide-y">
            {group.rows.map((row) => (
              <CapacityRow key={`${row.provider}:${row.account.id}`} row={row} now={now} />
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
