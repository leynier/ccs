/**
 * Settings section navigation: a vertical rail on wide screens and a picker on
 * narrow ones, where nine tabs would hide most of their labels off-screen.
 */

import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';
import { SETTINGS_TABS } from '../settings-tabs';
import type { SettingsTab } from '../types';

interface TabNavigationProps {
  activeTab: SettingsTab;
  onTabChange: (tab: SettingsTab) => void;
  /** Action beside the picker; the rail has no room for it. */
  narrowAction?: ReactNode;
}

export const SETTINGS_NARROW_QUERY = '(max-width: 1023px)';

export function TabNavigation({ activeTab, onTabChange, narrowAction }: TabNavigationProps) {
  const { t } = useTranslation();
  const isNarrow = useMediaQuery(SETTINGS_NARROW_QUERY);

  if (isNarrow) {
    return (
      <nav
        aria-label={t('settingsTabs.navLabel')}
        className="flex shrink-0 items-center gap-2 border-b bg-card px-4 py-2"
      >
        <Select value={activeTab} onValueChange={(value) => onTabChange(value as SettingsTab)}>
          <SelectTrigger aria-label={t('settingsTabs.choose')} className="min-w-0 flex-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SETTINGS_TABS.map(({ value, labelKey, icon: Icon }) => (
              <SelectItem key={value} value={value}>
                <span className="flex items-center gap-2">
                  <Icon aria-hidden className="size-4 shrink-0" />
                  {t(labelKey)}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {narrowAction}
      </nav>
    );
  }

  return (
    <nav
      aria-label={t('settingsTabs.navLabel')}
      className="scrollbar-thin flex w-48 shrink-0 flex-col gap-0.5 overflow-y-auto border-r bg-card p-3"
    >
      {SETTINGS_TABS.map(({ value, labelKey, icon: Icon }) => {
        const active = value === activeTab;
        return (
          <button
            key={value}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => onTabChange(value)}
            className={cn(
              'flex h-8 pointer-coarse:h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-2.5 text-sm text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
              active && 'bg-muted font-medium text-foreground'
            )}
          >
            <Icon aria-hidden className={cn('size-4 shrink-0', active && 'text-accent')} />
            {t(labelKey)}
          </button>
        );
      })}
    </nav>
  );
}
