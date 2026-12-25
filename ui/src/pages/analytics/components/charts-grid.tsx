/**
 * Charts Grid Component
 *
 * Trend on top, then cost by model beside session and proxy activity.
 */

import { useState } from 'react';
import type { MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { UsageTrendChart, type UsageMetric } from '@/components/analytics/usage-trend-chart';
import { SessionStatsCard } from '@/components/analytics/session-stats-card';
import { CliproxyStatsCard } from '@/components/analytics/cliproxy-stats-card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { usePrivacy } from '@/contexts/privacy-context';
import { CostByModelCard } from './cost-by-model-card';
import type { ModelUsage, PaginatedSessions, DailyUsage, HourlyUsage } from '@/hooks/use-usage';

interface ChartsGridProps {
  viewMode: 'daily' | 'hourly';
  trends: DailyUsage[] | undefined;
  hourlyData: HourlyUsage[] | undefined;
  models: ModelUsage[] | undefined;
  sessions: PaginatedSessions | undefined;
  isTrendsLoading: boolean;
  isHourlyLoading: boolean;
  isModelsLoading: boolean;
  isSessionsLoading: boolean;
  isSummaryLoading: boolean;
  onModelClick: (model: ModelUsage, event: MouseEvent) => void;
}

export function ChartsGrid({
  viewMode,
  trends,
  hourlyData,
  models,
  sessions,
  isTrendsLoading,
  isHourlyLoading,
  isModelsLoading,
  isSessionsLoading,
  isSummaryLoading,
  onModelClick,
}: ChartsGridProps) {
  const { t } = useTranslation();
  const { privacyMode } = usePrivacy();
  const [metric, setMetric] = useState<UsageMetric>('cost');
  const isHourly = viewMode === 'hourly';

  return (
    <>
      <section aria-labelledby="usage-trend" className="rounded-lg border bg-card">
        <header className="flex items-center justify-between gap-3 px-4 py-2.5">
          <h2 id="usage-trend" className="text-base font-semibold">
            {isHourly ? t('analytics.last24Hours') : t('analytics.trendTitle')}
          </h2>
          <Tabs value={metric} onValueChange={(value) => setMetric(value as UsageMetric)}>
            <TabsList aria-label={t('analytics.metric')} className="h-8">
              <TabsTrigger value="cost" className="text-xs">
                {t('analytics.cost')}
              </TabsTrigger>
              <TabsTrigger value="tokens" className="text-xs">
                {t('analytics.tokens')}
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </header>
        <div className="h-64 px-3 pb-3 sm:h-72">
          <UsageTrendChart
            data={isHourly ? hourlyData || [] : trends || []}
            isLoading={isHourly ? isHourlyLoading : isTrendsLoading}
            granularity={isHourly ? 'hourly' : 'daily'}
            metric={metric}
          />
        </div>
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <CostByModelCard
          models={models}
          isLoading={isModelsLoading}
          onModelClick={onModelClick}
          privacyMode={privacyMode}
        />
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-1">
          <SessionStatsCard data={sessions} isLoading={isSessionsLoading} />
          <CliproxyStatsCard isLoading={isSummaryLoading} />
        </div>
      </div>
    </>
  );
}
