/**
 * Settings section navigation: a vertical rail on wide screens, a scrollable
 * strip on narrow ones. Labels are never truncated to fit.
 */

import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { SETTINGS_TABS } from '../settings-tabs';
import type { SettingsTab } from '../types';

interface TabNavigationProps {
  activeTab: SettingsTab;
  onTabChange: (tab: SettingsTab) => void;
}

export function TabNavigation({ activeTab, onTabChange }: TabNavigationProps) {
  const { t } = useTranslation();
  const activeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
  }, [activeTab]);

  return (
    <nav
      aria-label={t('settingsTabs.navLabel')}
      className="scrollbar-thin flex shrink-0 gap-0.5 overflow-x-auto border-b bg-card p-2 lg:w-48 lg:flex-col lg:overflow-y-auto lg:border-b-0 lg:border-r lg:p-3"
    >
      {SETTINGS_TABS.map(({ value, labelKey, icon: Icon }) => {
        const active = value === activeTab;
        return (
          <button
            key={value}
            ref={active ? activeRef : undefined}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => onTabChange(value)}
            className={cn(
              'flex h-8 shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-2.5 text-sm text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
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
