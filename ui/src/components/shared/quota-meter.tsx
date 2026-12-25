import { useTranslation } from 'react-i18next';
import { formatCountdown, LOW_CAPACITY_PERCENT } from '@/lib/account-capacity';
import { cn, formatQuotaPercent } from '@/lib/utils';

interface QuotaMeterProps {
  name: string;
  /** Accessible name; defaults to "<name>: <n>% left". */
  label?: string;
  remainingPercent: number;
  exhausted?: boolean;
  resetAt?: string | null;
  now: number;
}

/** Remaining quota of one window. Healthy stays neutral so colour always means "look here". */
export function QuotaMeter({
  name,
  label,
  remainingPercent,
  exhausted = Math.round(remainingPercent) <= 0,
  resetAt = null,
  now,
}: QuotaMeterProps) {
  const { t } = useTranslation();
  const percent = formatQuotaPercent(remainingPercent);
  const reset = formatCountdown(resetAt, now);

  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="truncate text-muted-foreground" title={name}>
          {name}
        </span>
        <span className={cn('shrink-0 font-medium tabular-nums', exhausted && 'text-destructive')}>
          {percent}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label ?? t('capacity.meterLabel', { window: name, percent })}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Number(percent)}
        className="my-1 h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn(
            'h-full rounded-full transition-[width]',
            exhausted
              ? 'bg-destructive'
              : remainingPercent <= LOW_CAPACITY_PERCENT
                ? 'bg-warning'
                : 'bg-foreground/65'
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="h-4 truncate text-[11px] tabular-nums text-muted-foreground">
        {reset ? t('capacity.resetsIn', { time: reset }) : null}
      </p>
    </div>
  );
}
