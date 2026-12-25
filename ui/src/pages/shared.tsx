import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ResourcePoliciesPanel,
  SharedItemsSidebar,
  SharedMarkdownDetailPanel,
  SharedSettingsDetailPanel,
} from '@/components/shared-resources/shared-panels';
import {
  type SharedTabType,
  getPreferredInitialTab,
  getSharedErrorMessage,
  getSharedItemSourceMeta,
} from '@/components/shared-resources/shared-utils';
import { useAccounts } from '@/hooks/use-accounts';
import { useSharedItemContent, useSharedItems, useSharedSummary } from '@/hooks/use-shared';
import '@/lib/i18n';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  Box,
  FileJson,
  FileText,
  RefreshCw,
  Sparkles,
} from 'lucide-react';

export function SharedPage() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<SharedTabType>('commands');
  const [hasUserSelectedTab, setHasUserSelectedTab] = useState(false);
  const tabLabels: Record<SharedTabType, string> = {
    commands: t('sharedPage.commands'),
    skills: t('sharedPage.skills'),
    agents: t('sharedPage.agents'),
    plugins: t('sharedPage.plugins'),
    settings: t('sharedPage.settings'),
  };

  const [query, setQuery] = useState('');
  const [selectedItemPath, setSelectedItemPath] = useState<string | null>(null);
  // Below lg the list and the item are two steps that share one page scroll.
  const detailOpen = selectedItemPath !== null;
  const pageRef = useRef<HTMLDivElement>(null);
  const listScrollRef = useRef(0);

  useLayoutEffect(() => {
    if (pageRef.current) pageRef.current.scrollTop = detailOpen ? 0 : listScrollRef.current;
  }, [detailOpen]);

  const openItem = (path: string) => {
    listScrollRef.current = detailOpen ? listScrollRef.current : (pageRef.current?.scrollTop ?? 0);
    setSelectedItemPath(path);
  };

  const {
    data: summary,
    isError: isSummaryError,
    error: summaryError,
    refetch: refetchSummary,
  } = useSharedSummary();

  const { data: accountsView } = useAccounts();
  const activeTab = summary && !hasUserSelectedTab ? getPreferredInitialTab(summary) : tab;
  const { data: items, isLoading, isFetching, isError, error, refetch } = useSharedItems(activeTab);
  const allItems = items?.items ?? [];
  const normalizedQuery = query.trim().toLowerCase();
  const activeQuery = query.trim();

  const filteredItems = useMemo(() => {
    const sourceItems = items?.items ?? [];
    if (!normalizedQuery) {
      return sourceItems;
    }

    return sourceItems.filter((item) => {
      const sourceLabel = getSharedItemSourceMeta(item.source, t)?.label;
      return [item.name, item.description, item.path, item.source, sourceLabel].some(
        (value) => typeof value === 'string' && value.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [items, normalizedQuery, t]);

  const selectedItem = useMemo(() => {
    if (filteredItems.length === 0) {
      return null;
    }

    if (!selectedItemPath) {
      return filteredItems[0];
    }

    return filteredItems.find((item) => item.path === selectedItemPath) ?? filteredItems[0];
  }, [filteredItems, selectedItemPath]);

  const contentPath =
    activeTab === 'settings' && summary?.settings ? 'settings.json' : (selectedItem?.path ?? null);
  const {
    data: selectedItemContent,
    isLoading: isContentLoading,
    isError: isContentError,
    error: contentError,
    refetch: refetchContent,
  } = useSharedItemContent(activeTab, contentPath);

  const tabs: {
    id: SharedTabType;
    label: string;
    icon: typeof FileText;
    count: number | string;
  }[] = [
    { id: 'commands', label: tabLabels.commands, icon: FileText, count: summary?.commands ?? 0 },
    { id: 'skills', label: tabLabels.skills, icon: Sparkles, count: summary?.skills ?? 0 },
    { id: 'agents', label: tabLabels.agents, icon: Bot, count: summary?.agents ?? 0 },
    { id: 'plugins', label: tabLabels.plugins, icon: Box, count: summary?.plugins ?? 0 },
    {
      id: 'settings',
      label: tabLabels.settings,
      icon: FileJson,
      count: summary?.settings ? 1 : 0,
    },
  ];
  const settingsCount = summary?.settings ? 1 : 0;
  const currentItemCount = activeTab === 'settings' ? settingsCount : allItems.length;
  const currentVisibleCount = activeTab === 'settings' ? settingsCount : filteredItems.length;
  const showListStatus = activeTab === 'settings' || (!isLoading && !isError);
  const emptyStateMessage =
    activeTab === 'plugins'
      ? t('sharedPage.noPluginsFound')
      : t('sharedPage.noSharedFound', { tab: activeTab });

  const hasNoItems = !isLoading && !isError && allItems.length === 0;
  const hasNoMatches = !isLoading && !isError && allItems.length > 0 && filteredItems.length === 0;
  const sharedResourceAccounts =
    accountsView?.accounts.filter(
      (account) => (account.shared_resource_mode || 'shared') === 'shared'
    ) ?? [];
  const profileLocalResourceAccounts =
    accountsView?.accounts.filter((account) => account.shared_resource_mode === 'profile-local') ??
    [];

  // TODO i18n: missing key for "Shared item totals could not be loaded. Listing still works."
  const summaryErrorMessage = getSharedErrorMessage(
    summaryError,
    'Shared item totals could not be loaded. Listing still works.'
  );
  const itemsErrorMessage = getSharedErrorMessage(
    error,
    `Unable to fetch shared ${activeTab}. Please try again.`
  );
  const contentErrorMessage = getSharedErrorMessage(
    contentError,
    `Unable to load content for ${selectedItem?.name ?? 'selected item'}.`
  );

  return (
    <div ref={pageRef} className="flex h-full flex-col overflow-auto lg:overflow-hidden">
      <div className={cn('space-y-3 p-4 sm:p-6 sm:pb-4', detailOpen && 'max-lg:hidden')}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 space-y-3">
            <Tabs
              value={activeTab}
              onValueChange={(nextTab) => {
                setHasUserSelectedTab(true);
                setTab(nextTab as SharedTabType);
                setQuery('');
                setSelectedItemPath(null);
              }}
            >
              <TabsList className="scroll-strip max-w-full justify-start">
                {tabs.map((item) => (
                  <TabsTrigger
                    key={item.id}
                    value={item.id}
                    className="flex shrink-0 items-center gap-2"
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.label}</span>
                    <span className="text-xs text-muted-foreground">({item.count})</span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        </div>

        {summary && !summary.symlinkStatus.valid && (
          <Alert variant="warning">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>{t('sharedPage.configurationRequired')}</AlertTitle>
            <AlertDescription>
              {summary.symlinkStatus.message}. {t('sharedPage.runSync')}
            </AlertDescription>
          </Alert>
        )}

        {isSummaryError && (
          <Alert variant="info">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>{t('sharedPage.countsUnavailable')}</AlertTitle>
            <AlertDescription>
              <p>{summaryErrorMessage}</p>
              <div className="mt-3">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    void refetchSummary();
                  }}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  {t('sharedPage.retryCounts')}
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {accountsView ? (
          <ResourcePoliciesPanel
            sharedCount={sharedResourceAccounts.length}
            profileLocalCount={profileLocalResourceAccounts.length}
            profileLocalNames={profileLocalResourceAccounts.map((account) => account.name)}
          />
        ) : null}
      </div>

      <div
        className={cn(
          'px-4 pb-4 sm:px-6 sm:pb-6 lg:min-h-0 lg:flex-1',
          detailOpen && 'max-lg:px-0 max-lg:pb-0'
        )}
      >
        <div
          className={cn(
            'overflow-hidden rounded-lg border bg-card lg:h-full',
            detailOpen && 'max-lg:overflow-visible max-lg:rounded-none max-lg:border-0'
          )}
        >
          <div className="grid grid-cols-1 lg:h-full lg:min-h-0 lg:grid-cols-[320px_minmax(0,1fr)]">
            <SharedItemsSidebar
              className={cn(detailOpen && 'max-lg:hidden')}
              activeTab={activeTab}
              tabLabel={tabLabels[activeTab]}
              query={query}
              activeQuery={activeQuery}
              onQueryChange={setQuery}
              showListStatus={showListStatus}
              currentVisibleCount={currentVisibleCount}
              currentItemCount={currentItemCount}
              isFetching={isFetching}
              summarySettings={Boolean(summary?.settings)}
              isLoading={isLoading}
              isError={isError}
              itemsErrorMessage={itemsErrorMessage}
              hasNoItems={hasNoItems}
              hasNoMatches={hasNoMatches}
              emptyStateMessage={emptyStateMessage}
              filteredItems={filteredItems}
              selectedItem={selectedItem}
              onSelectItem={openItem}
              onRetry={() => {
                void refetch();
              }}
            />

            <div
              className={cn(
                'flex min-w-0 flex-col bg-muted/20 lg:min-h-0',
                !detailOpen && 'max-lg:hidden'
              )}
            >
              <div className="sticky top-0 z-10 shrink-0 border-b bg-card px-2 py-1 lg:hidden">
                <Button variant="ghost" size="sm" onClick={() => setSelectedItemPath(null)}>
                  <ArrowLeft />
                  {t('sharedPage.backToList')}
                </Button>
              </div>
              {!selectedItem && activeTab !== 'settings' ? (
                <div className="min-h-[320px] flex items-center justify-center p-6 text-center text-muted-foreground">
                  {t('sharedPage.selectOne', { tab: activeTab.slice(0, -1) })}
                </div>
              ) : activeTab === 'settings' ? (
                <SharedSettingsDetailPanel
                  summarySettings={Boolean(summary?.settings)}
                  selectedItemContent={selectedItemContent}
                  isContentLoading={isContentLoading}
                  isContentError={isContentError}
                  contentErrorMessage={contentErrorMessage}
                  onRetryContent={() => {
                    void refetchContent();
                  }}
                />
              ) : selectedItem ? (
                <SharedMarkdownDetailPanel
                  selectedItem={selectedItem}
                  selectedItemContent={selectedItemContent}
                  isContentLoading={isContentLoading}
                  isContentError={isContentError}
                  contentErrorMessage={contentErrorMessage}
                  onRetryContent={() => {
                    void refetchContent();
                  }}
                />
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
