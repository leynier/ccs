/**
 * Usage Trend Chart Component
 *
 * One bar per day (or hour) for a single metric. Tokens and cost have unrelated
 * scales, so the reader switches metric instead of comparing two y-axes; the
 * tooltip always lists both. Respects privacy mode to blur sensitive data.
 */

import { useCallback, useMemo } from 'react';
import {
  Bar,
  CartesianGrid,
  Line,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { formatCompactNumber } from '@/lib/format';
import type { DailyUsage, HourlyUsage } from '@/hooks/use-usage';
import { usePrivacy, PRIVACY_BLUR_CLASS } from '@/contexts/privacy-context';

type ChartData = DailyUsage | HourlyUsage;
export type UsageMetric = 'cost' | 'tokens';

interface UsageTrendChartProps {
  data: ChartData[];
  isLoading?: boolean;
  granularity?: 'daily' | 'monthly' | 'hourly';
  metric?: UsageMetric;
  className?: string;
}

interface AxisTickProps {
  x?: number;
  y?: number;
  payload?: { value: string | number };
}

interface TooltipPayloadEntry {
  name?: string;
  value?: string | number;
}

interface UsageTrendTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string | number;
  privacyMode: boolean;
}

function UsageTrendTooltip({ active, payload, label, privacyMode }: UsageTrendTooltipProps) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="rounded-md border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-lg">
      <p className="mb-1 font-medium">{label}</p>
      {payload.map((entry) => (
        <p
          key={entry.name}
          className={cn('tabular-nums text-muted-foreground', privacyMode && PRIVACY_BLUR_CLASS)}
        >
          {entry.name}:{' '}
          {entry.name === 'Tokens'
            ? formatCompactNumber(Number(entry.value) || 0)
            : `$${entry.value}`}
        </p>
      ))}
    </div>
  );
}

export function UsageTrendChart({
  data,
  isLoading,
  granularity = 'daily',
  metric = 'cost',
  className,
}: UsageTrendChartProps) {
  const { privacyMode } = usePrivacy();
  const { t } = useTranslation();

  const chartData = useMemo(
    () =>
      (data ?? []).map((item) => ({
        ...item,
        dateFormatted: formatTime('hour' in item ? item.hour : item.date, granularity),
        costRounded: Number(item.cost.toFixed(2)),
      })),
    [data, granularity]
  );

  const renderValueTick = useCallback(
    ({ x = 0, y = 0, payload }: AxisTickProps) => {
      const value = Number(payload?.value ?? 0);
      return (
        <text
          x={x}
          y={y}
          dy={4}
          textAnchor="end"
          fontSize={12}
          className={cn('fill-muted-foreground', privacyMode && 'blur-[4px]')}
        >
          {metric === 'cost' ? `$${formatCompactNumber(value)}` : formatCompactNumber(value)}
        </text>
      );
    },
    [metric, privacyMode]
  );

  const renderTooltip = useCallback(
    (props: { active?: boolean; payload?: unknown; label?: string | number }) => (
      <UsageTrendTooltip
        active={props.active}
        payload={props.payload as TooltipPayloadEntry[] | undefined}
        label={props.label}
        privacyMode={privacyMode}
      />
    ),
    [privacyMode]
  );

  if (isLoading) {
    return <Skeleton className={cn('h-full w-full', className)} />;
  }

  if (chartData.length === 0) {
    return (
      <div className={cn('flex h-full items-center justify-center', className)}>
        <p className="text-sm text-muted-foreground">
          {granularity === 'hourly' ? t('analytics.noDailyUsage') : t('analytics.noUsageData')}
        </p>
      </div>
    );
  }

  const isCost = metric === 'cost';

  return (
    <div className={cn('h-full w-full', className)}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={chartData}
          margin={{ top: 8, right: 4, left: 0, bottom: 0 }}
          barCategoryGap="18%"
        >
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="dateFormatted"
            tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
            tickLine={false}
            axisLine={{ stroke: 'var(--border)' }}
            minTickGap={24}
          />
          <YAxis
            yAxisId="metric"
            tick={renderValueTick}
            tickLine={false}
            axisLine={false}
            width={56}
          />
          <YAxis yAxisId="tooltip-only" hide />
          <Tooltip content={renderTooltip} cursor={{ fill: 'var(--muted)', opacity: 0.7 }} />
          <Bar
            yAxisId="metric"
            dataKey={isCost ? 'costRounded' : 'tokens'}
            name={isCost ? 'Cost' : 'Tokens'}
            fill="var(--chart-1)"
            radius={[4, 4, 0, 0]}
            maxBarSize={26}
            isAnimationActive={false}
          />
          {/* Unpainted: puts the other measure in the tooltip without a second visible scale. */}
          <Line
            yAxisId="tooltip-only"
            dataKey={isCost ? 'tokens' : 'costRounded'}
            name={isCost ? 'Tokens' : 'Cost'}
            strokeWidth={0}
            dot={false}
            activeDot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

/** API keys are calendar days, so read them as local dates; `new Date()` would shift them by a day. */
function parseCalendarDate(value: string): Date {
  const [year, month = 1, day = 1] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function formatTime(timeStr: string, granularity: 'daily' | 'monthly' | 'hourly'): string {
  if (granularity === 'hourly') {
    // Hour buckets are UTC ("YYYY-MM-DD HH:00") and shown in local time.
    const [datePart, timePart] = timeStr.split(' ');
    return datePart && timePart
      ? format(new Date(`${datePart}T${timePart}:00Z`), 'HH:mm')
      : timeStr;
  }
  return format(parseCalendarDate(timeStr), granularity === 'monthly' ? 'MMM yyyy' : 'MMM d');
}
