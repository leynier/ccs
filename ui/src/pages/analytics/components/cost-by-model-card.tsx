/**
 * Cost by model: what the spend is made of, then models ranked by cost.
 */

import { useMemo } from 'react';
import type { MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Skeleton } from '@/components/ui/skeleton';
import { PRIVACY_BLUR_CLASS } from '@/contexts/privacy-context';
import type { ModelUsage } from '@/hooks/use-usage';
import { formatUsd } from '@/lib/format';
import { cn } from '@/lib/utils';
import { formatTokens } from '../utils';

interface CostByModelCardProps {
  models: ModelUsage[] | undefined;
  isLoading: boolean;
  onModelClick: (model: ModelUsage, event: MouseEvent) => void;
  privacyMode: boolean;
}

const COST_PARTS = [
  { key: 'input', labelKey: 'analytics.input', color: 'var(--chart-1)' },
  { key: 'output', labelKey: 'analytics.output', color: 'var(--chart-2)' },
  { key: 'cacheCreation', labelKey: 'analytics.cacheWrite', color: 'var(--chart-3)' },
  { key: 'cacheRead', labelKey: 'analytics.cacheRead', color: 'var(--chart-4)' },
] as const;

export function CostByModelCard({
  models,
  isLoading,
  onModelClick,
  privacyMode,
}: CostByModelCardProps) {
  const { t } = useTranslation();
  const ranked = useMemo(() => [...(models ?? [])].sort((a, b) => b.cost - a.cost), [models]);
  const totalCost = ranked.reduce((sum, model) => sum + model.cost, 0);
  const maxCost = ranked[0]?.cost ?? 0;
  const blur = privacyMode && PRIVACY_BLUR_CLASS;

  return (
    <section aria-labelledby="cost-by-model" className="rounded-lg border bg-card">
      <h2 id="cost-by-model" className="border-b px-4 py-3 text-base font-semibold">
        {t('analytics.costByModel')}
      </h2>
      {isLoading ? (
        <div className="space-y-3 p-4">
          <Skeleton className="h-10 w-full" />
          {[1, 2, 3, 4].map((row) => (
            <Skeleton key={row} className="h-8 w-full" />
          ))}
        </div>
      ) : ranked.length === 0 ? (
        <p className="px-4 py-10 text-center text-sm text-muted-foreground">
          {t('analyticsCards.noModelData')}
        </p>
      ) : (
        <>
          <CostMix models={ranked} totalCost={totalCost} blur={blur} />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr className="border-y">
                  <th scope="col" className="px-4 py-2 text-left font-normal">
                    {t('analytics.model')}
                  </th>
                  <th
                    scope="col"
                    className="hidden w-2/5 px-2 py-2 text-left font-normal sm:table-cell"
                  >
                    {t('analytics.share')}
                  </th>
                  <th scope="col" className="hidden px-2 py-2 text-right font-normal sm:table-cell">
                    {t('analytics.tokens')}
                  </th>
                  <th scope="col" className="px-4 py-2 text-right font-normal">
                    {t('analytics.cost')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {ranked.map((model) => (
                  <tr key={model.model} className="hover:bg-muted/50">
                    <th scope="row" className="px-4 py-2 text-left font-medium">
                      <button
                        type="button"
                        onClick={(event) => onModelClick(model, event)}
                        title={model.model}
                        className="block max-w-full rounded-sm text-left underline-offset-4 wrap-anywhere pointer-coarse:py-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {model.model}
                      </button>
                      <p
                        className={cn(
                          'text-xs font-normal tabular-nums text-muted-foreground sm:hidden',
                          blur
                        )}
                      >
                        {formatTokens(model.tokens)} {t('analytics.tokens').toLowerCase()},{' '}
                        {totalCost > 0 ? Math.round((model.cost / totalCost) * 100) : 0}%
                      </p>
                    </th>
                    <td className="hidden px-2 py-2 sm:table-cell">
                      <div className="flex items-center gap-2.5">
                        <div className="h-2 flex-1">
                          <div
                            className="h-full rounded-r-sm"
                            style={{
                              width: `${maxCost > 0 ? (model.cost / maxCost) * 100 : 0}%`,
                              backgroundColor: 'var(--chart-1)',
                            }}
                          />
                        </div>
                        <span className="w-9 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                          {totalCost > 0 ? Math.round((model.cost / totalCost) * 100) : 0}%
                        </span>
                      </div>
                    </td>
                    <td
                      className={cn(
                        'hidden px-2 py-2 text-right tabular-nums text-muted-foreground sm:table-cell',
                        blur
                      )}
                    >
                      {formatTokens(model.tokens)}
                    </td>
                    <td className={cn('px-4 py-2 text-right font-medium tabular-nums', blur)}>
                      {formatUsd(model.cost)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

function CostMix({
  models,
  totalCost,
  blur,
}: {
  models: ModelUsage[];
  totalCost: number;
  blur: string | false;
}) {
  const { t } = useTranslation();
  const parts = COST_PARTS.map((part) => {
    const cost = models.reduce((sum, model) => sum + (model.costBreakdown[part.key]?.cost ?? 0), 0);
    return { ...part, cost, percent: totalCost > 0 ? (cost / totalCost) * 100 : 0 };
  });

  return (
    <div className="space-y-2.5 px-4 py-3">
      <h3 className="text-xs text-muted-foreground">{t('analytics.costMix')}</h3>
      <div aria-hidden className="flex h-2.5 gap-0.5 overflow-hidden rounded-sm">
        {parts
          .filter((part) => part.percent > 0)
          .map((part) => (
            <div
              key={part.key}
              style={{ width: `${part.percent}%`, backgroundColor: part.color }}
              title={`${t(part.labelKey)}: ${Math.round(part.percent)}%`}
            />
          ))}
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs sm:grid-cols-4">
        {parts.map((part) => (
          <div key={part.key} className="min-w-0">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <span
                aria-hidden
                className="size-2 shrink-0 rounded-[2px]"
                style={{ backgroundColor: part.color }}
              />
              <span className="truncate">{t(part.labelKey)}</span>
            </dt>
            <dd className="pl-3.5 tabular-nums">
              <span className={cn('font-medium', blur)}>{formatUsd(part.cost)}</span>{' '}
              <span className="text-muted-foreground">{Math.round(part.percent)}%</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
