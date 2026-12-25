/**
 * Headline usage figures. Respects privacy mode to blur sensitive financial data.
 */

import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { formatCompactNumber, formatUsd } from '@/lib/format';
import type { UsageSummary } from '@/hooks/use-usage';
import { usePrivacy, PRIVACY_BLUR_CLASS } from '@/contexts/privacy-context';
import { useTranslation } from 'react-i18next';

interface UsageSummaryCardsProps {
  data?: UsageSummary;
  isLoading?: boolean;
}

export function UsageSummaryCards({ data, isLoading }: UsageSummaryCardsProps) {
  const { privacyMode } = usePrivacy();
  const { t } = useTranslation();
  const totalTokens = data?.totalTokens ?? 0;
  const inputTokens = data?.totalInputTokens ?? 0;
  const outputTokens = data?.totalOutputTokens ?? 0;
  const cacheTokens = data?.totalCacheTokens ?? 0;
  const breakdown = data?.tokenBreakdown;

  const cacheCost = (breakdown?.cacheCreation?.cost ?? 0) + (breakdown?.cacheRead?.cost ?? 0);
  const cacheCostPercent = data?.totalCost ? Math.round((cacheCost / data.totalCost) * 100) : 0;
  const totalIncludesCache = cacheTokens > 0 && totalTokens > inputTokens + outputTokens;

  const figures = [
    {
      title: t('analyticsSummary.totalCost'),
      value: formatUsd(data?.totalCost ?? 0),
      detail: t('analyticsSummary.totalCostSubtitle', {
        value: data?.averageCostPerDay?.toFixed(2) ?? '0.00',
      }),
    },
    {
      title:
        cacheTokens > 0 && !totalIncludesCache
          ? 'Total Tokens (I/O)'
          : t('analyticsSummary.totalTokens'),
      value: formatCompactNumber(totalTokens),
      detail: totalIncludesCache
        ? `${formatCompactNumber(inputTokens)} in / ${formatCompactNumber(outputTokens)} out / ${formatCompactNumber(cacheTokens)} cache`
        : t('analyticsSummary.totalTokensSubtitle', {
            input: formatCompactNumber(inputTokens),
            output: formatCompactNumber(outputTokens),
          }),
    },
    {
      title: t('analyticsSummary.cacheTokens'),
      value: formatCompactNumber(cacheTokens),
      detail: t('analyticsSummary.cacheTokensSubtitle', {
        cost: cacheCost.toFixed(2),
        percent: cacheCostPercent,
      }),
    },
    {
      title: t('analyticsSummary.inputCost'),
      value: formatUsd(breakdown?.input?.cost ?? 0),
      detail: t('analyticsSummary.tokensSubtitle', {
        value: formatCompactNumber(breakdown?.input?.tokens ?? 0),
      }),
    },
    {
      title: t('analyticsSummary.outputCost'),
      value: formatUsd(breakdown?.output?.cost ?? 0),
      detail: t('analyticsSummary.tokensSubtitle', {
        value: formatCompactNumber(breakdown?.output?.tokens ?? 0),
      }),
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border lg:grid-cols-5">
      {figures.map((figure, index) => (
        <div
          key={figure.title}
          className={cn('min-w-0 bg-card px-4 py-3', index === 0 && 'col-span-2 lg:col-span-1')}
        >
          <dt className="truncate text-xs text-muted-foreground">{figure.title}</dt>
          <dd>
            {isLoading ? (
              <>
                <Skeleton className="my-1 h-6 w-24" />
                <Skeleton className="h-3 w-28" />
              </>
            ) : (
              <>
                <p
                  className={cn(
                    'truncate text-2xl font-semibold leading-tight',
                    privacyMode && PRIVACY_BLUR_CLASS
                  )}
                >
                  {figure.value}
                </p>
                <p
                  title={privacyMode ? undefined : figure.detail}
                  className={cn(
                    'text-xs text-muted-foreground sm:truncate',
                    privacyMode && PRIVACY_BLUR_CLASS
                  )}
                >
                  {figure.detail}
                </p>
              </>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
