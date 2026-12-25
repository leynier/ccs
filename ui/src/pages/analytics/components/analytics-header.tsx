/**
 * Analytics Header Component
 *
 * Title, date filter, 24H button, and refresh controls.
 */

import type { DateRange } from 'react-day-picker';
import { subDays, startOfMonth } from 'date-fns';
import { Button } from '@/components/ui/button';
import { DateRangeFilter } from '@/components/analytics/date-range-filter';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Info, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { AnalyticsProfileOption } from '../hooks';

interface AnalyticsHeaderProps {
  dateRange: DateRange | undefined;
  onDateRangeChange: (range: DateRange | undefined) => void;
  onTodayClick: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  lastUpdatedText: string | null;
  viewMode: 'daily' | 'hourly';
  selectedProfile: string;
  profileOptions: AnalyticsProfileOption[];
  onProfileChange: (profile: string) => void;
}

export function AnalyticsHeader({
  dateRange,
  onDateRangeChange,
  onTodayClick,
  onRefresh,
  isRefreshing,
  lastUpdatedText,
  viewMode,
  selectedProfile,
  profileOptions,
  onProfileChange,
}: AnalyticsHeaderProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex shrink-0 items-center gap-1 max-sm:min-w-0 max-sm:flex-1">
        <Select value={selectedProfile} onValueChange={onProfileChange}>
          <SelectTrigger
            className="h-8 w-[170px] max-sm:w-full"
            aria-label={t('analytics.profileFilter')}
          >
            <SelectValue placeholder={t('analytics.allProfiles')}>
              {profileOptions.find((o) => o.value === selectedProfile)?.label ??
                t('analytics.allProfiles')}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {profileOptions.map((option) => (
              <SelectItem key={option.value} value={option.value} disabled={!option.supported}>
                <span className="flex flex-col">
                  <span>{option.label}</span>
                  <span className="text-xs text-muted-foreground">{option.description}</span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {selectedProfile !== 'all' && (
          <TooltipProvider delayDuration={150}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label="Selected-profile analytics scope"
                  className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <Info className="size-4" aria-hidden="true" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" align="start" className="max-w-xs text-xs">
                Selected-profile analytics include only default/account data with stable profile
                attribution. CLIProxy and native runtime snapshots remain in All profiles.
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>
      <DateRangeFilter
        className="max-sm:order-last max-sm:w-full"
        leading={
          <Button
            variant={viewMode === 'hourly' ? 'default' : 'outline'}
            size="sm"
            className="max-sm:flex-1 max-sm:px-2"
            onClick={onTodayClick}
          >
            24H
          </Button>
        }
        value={dateRange}
        onChange={onDateRangeChange}
        presets={[
          { label: '7D', range: { from: subDays(new Date(), 7), to: new Date() } },
          { label: '30D', range: { from: subDays(new Date(), 30), to: new Date() } },
          {
            label: t('analytics.month'),
            range: { from: startOfMonth(new Date()), to: new Date() },
          },
          { label: t('analytics.allTime'), range: { from: undefined, to: new Date() } },
        ]}
      />

      <div className="ml-auto flex items-center gap-2">
        {lastUpdatedText && (
          <span className="whitespace-nowrap text-xs tabular-nums text-muted-foreground max-sm:hidden">
            {t('analytics.updated', { value: lastUpdatedText })}
          </span>
        )}
        <Button
          variant="outline"
          size="icon-sm"
          onClick={onRefresh}
          disabled={isRefreshing}
          aria-label={t('analytics.refresh')}
          title={t('analytics.refresh')}
        >
          <RefreshCw className={isRefreshing ? 'animate-spin' : undefined} />
        </Button>
      </div>
    </div>
  );
}
