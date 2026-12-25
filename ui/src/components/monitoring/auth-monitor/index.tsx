/**
 * Auth Monitor Component with Account Flow Visualization
 * Shows request flow from accounts to providers using custom SVG bezier curves
 * Uses glass panel aesthetic with hover interactions and glow effects
 */

import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { STATUS_COLORS } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { AccountFlowViz } from '@/components/account-flow-viz';
import { useMediaQuery } from '@/hooks/use-media-query';
import { usePrivacy } from '@/contexts/privacy-context';
import {
  useBulkPauseAccounts,
  useBulkResumeAccounts,
  usePauseAccount,
  useResumeAccount,
} from '@/hooks/use-cliproxy';
import { AlertTriangle } from 'lucide-react';

import { useAuthMonitorData } from './hooks';
import { AccountTrafficList } from './components/account-traffic-list';
import { ProviderCard } from './components/provider-card';
import { SummaryCard } from './components/summary-card';
import { getSuccessRate } from './utils';

const STORAGE_KEY = 'auth-monitor-selected-provider';

export function AuthMonitor() {
  const { t } = useTranslation();
  const {
    accounts,
    totalSuccess,
    totalFailure,
    totalRequests,
    providerStats,
    recentRequests,
    overallSuccessRate,
    isLoading,
    error,
    timeSinceUpdate,
  } = useAuthMonitorData();

  const { privacyMode } = usePrivacy();
  const isNarrow = useMediaQuery('(max-width: 1023px)');

  // Persist selected provider in localStorage
  const [selectedProvider, setSelectedProviderState] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(STORAGE_KEY);
    }
    return null;
  });

  // Wrapper to persist selection
  const setSelectedProvider = (provider: string | null) => {
    setSelectedProviderState(provider);
    if (provider) {
      localStorage.setItem(STORAGE_KEY, provider);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  // Effective provider: prefer saved (if still exists) > null (show grid)
  const effectiveProvider = useMemo(() => {
    if (selectedProvider && providerStats.some((p) => p.provider === selectedProvider)) {
      return selectedProvider;
    }
    return null;
  }, [selectedProvider, providerStats]);
  const [hoveredProvider, setHoveredProvider] = useState<string | null>(null);

  // Account control mutations for flow viz
  const pauseMutation = usePauseAccount();
  const resumeMutation = useResumeAccount();
  const bulkPauseMutation = useBulkPauseAccounts();
  const bulkResumeMutation = useBulkResumeAccounts();

  // Get selected provider data for detail view
  const selectedProviderData = effectiveProvider
    ? providerStats.find((ps) => ps.provider === effectiveProvider)
    : null;
  const displayedAccountCount = selectedProviderData?.accountCount ?? accounts.length;
  const displayedSuccess = selectedProviderData?.successCount ?? totalSuccess;
  const displayedFailure = selectedProviderData?.failureCount ?? totalFailure;
  const displayedTotalRequests = selectedProviderData?.totalRequests ?? totalRequests;
  const displayedSuccessRate = selectedProviderData
    ? getSuccessRate(selectedProviderData.successCount, selectedProviderData.failureCount)
    : overallSuccessRate;
  const showHighFailureGuidance =
    displayedAccountCount >= 5 && displayedFailure >= 20 && displayedSuccessRate < 50;

  const isPausing =
    pauseMutation.isPending ||
    resumeMutation.isPending ||
    bulkPauseMutation.isPending ||
    bulkResumeMutation.isPending;

  const handlePauseToggle = (accountIds: string[], paused: boolean) => {
    if (!effectiveProvider || isPausing) return;

    if (accountIds.length > 1) {
      if (paused) {
        bulkPauseMutation.mutate({ provider: effectiveProvider, accountIds });
      } else {
        bulkResumeMutation.mutate({ provider: effectiveProvider, accountIds });
      }
      return;
    }

    const [accountId] = accountIds;
    if (!accountId) return;

    if (paused) {
      pauseMutation.mutate({ provider: effectiveProvider, accountId });
    } else {
      resumeMutation.mutate({ provider: effectiveProvider, accountId });
    }
  };

  if (isLoading) {
    return (
      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-20" />
        </div>
        <div className="p-4 space-y-4">
          <div className="flex gap-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-16 flex-1 rounded-lg" />
            ))}
          </div>
          <Skeleton className="h-48 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  if (error || accounts.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="traffic-title"
      className="overflow-hidden rounded-lg border bg-card text-sm"
    >
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b px-4 py-3">
        <h2 id="traffic-title" className="text-base font-semibold">
          {t('authMonitor.trafficTitle')}
        </h2>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs tabular-nums text-muted-foreground">
          <span>{t('authMonitor.accountsCount', { count: displayedAccountCount })}</span>
          <span>
            {displayedTotalRequests.toLocaleString()} {t('authMonitorLive.requestsLabel')}
          </span>
          <span>
            {timeSinceUpdate
              ? t('authMonitorLive.updated', { time: timeSinceUpdate })
              : t('authMonitorLive.updatedNow')}
          </span>
        </div>
      </header>

      {/* Summary Stats Row */}
      <div className="grid grid-cols-2 gap-px border-b bg-border sm:grid-cols-4">
        <SummaryCard label={t('authMonitor.accounts')} value={displayedAccountCount} />
        <SummaryCard label={t('authMonitor.success')} value={displayedSuccess.toLocaleString()} />
        <SummaryCard
          label={t('authMonitor.failed')}
          value={displayedFailure.toLocaleString()}
          color={displayedFailure > 0 ? STATUS_COLORS.failed : undefined}
        />
        <SummaryCard
          label={t('authMonitor.successRate')}
          value={`${displayedSuccessRate}%`}
          color={
            displayedSuccessRate >= 95
              ? undefined
              : displayedSuccessRate >= 80
                ? STATUS_COLORS.degraded
                : STATUS_COLORS.failed
          }
        />
      </div>

      {showHighFailureGuidance && (
        <div className="flex items-start gap-3 border-b border-warning/30 bg-warning/10 px-4 py-3 text-xs">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          <div className="space-y-1">
            <p className="font-semibold text-foreground">High CLIProxy failure rate detected</p>
            <p className="text-muted-foreground">
              Select the affected provider, pause failing accounts, then check{' '}
              <code className="rounded bg-muted px-1 py-0.5 font-mono">ccs cliproxy routing</code>.
              For large Codex pools, prefer a smaller healthy active set and attach CLIProxy logs if
              failures continue.
            </p>
          </div>
        </div>
      )}

      {/* Flow Visualization */}
      <div className="relative overflow-hidden">
        {selectedProviderData && isNarrow ? (
          <AccountTrafficList
            stats={selectedProviderData}
            privacyMode={privacyMode}
            onBack={() => setSelectedProvider(null)}
            onPauseToggle={handlePauseToggle}
            isPausingAccount={isPausing}
          />
        ) : selectedProviderData ? (
          <AccountFlowViz
            providerData={selectedProviderData}
            recentRequests={recentRequests}
            onBack={() => setSelectedProvider(null)}
            onPauseToggle={handlePauseToggle}
            isPausingAccount={isPausing}
          />
        ) : (
          <div className="p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {providerStats.map((ps) => (
                <ProviderCard
                  key={ps.provider}
                  stats={ps}
                  isHovered={hoveredProvider === ps.provider}
                  privacyMode={privacyMode}
                  onSelect={() => setSelectedProvider(ps.provider)}
                  onMouseEnter={() => setHoveredProvider(ps.provider)}
                  onMouseLeave={() => setHoveredProvider(null)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// Re-export types for barrel
export type { AccountRow, ProviderStats } from './types';
