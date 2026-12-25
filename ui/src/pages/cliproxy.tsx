/**
 * CLIProxy Page - Master-Detail Layout
 * Left sidebar: Provider navigation + Quick actions
 * Right panel: Provider Editor with split-view (settings + code editor)
 */

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Check, X, RefreshCw, Plus, GitBranch, Trash2 } from 'lucide-react';
import { MasterDetail } from '@/components/layout/master-detail';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { QuickSetupWizard } from '@/components/quick-setup-wizard';
import { AddAccountDialog } from '@/components/account/add-account-dialog';
import { AccountSafetyWarningCard } from '@/components/account/account-safety-warning-card';
import { ProviderEditor } from '@/components/cliproxy/provider-editor';
import { ProviderLogo } from '@/components/cliproxy/provider-logo';
import { ProxyStatusWidget } from '@/components/monitoring/proxy-status-widget';
import {
  useCliproxy,
  useCliproxyAuth,
  useCliproxyCatalog,
  useSetDefaultAccount,
  useRemoveAccount,
  usePauseAccount,
  useResumeAccount,
  useSoloAccount,
  useBulkPauseAccounts,
  useBulkResumeAccounts,
  useDeleteVariant,
} from '@/hooks/use-cliproxy';
import type { AuthStatus, OAuthAccount, Variant } from '@/lib/api-client';
import { buildUiCatalogs } from '@/lib/model-catalogs';
import {
  getProviderDisplayName,
  groupProvidersBySection,
  isValidProvider,
} from '@/lib/provider-config';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

// Sidebar provider item
function ProviderSidebarItem({
  status,
  isSelected,
  onSelect,
}: {
  status: AuthStatus;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const { t } = useTranslation();
  const accountCount = status.accounts?.length || 0;

  return (
    <button
      type="button"
      aria-current={isSelected ? 'true' : undefined}
      className={cn(
        'flex h-9 pointer-coarse:h-11 w-full items-center gap-2.5 rounded-md px-2 text-left text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
        isSelected ? 'bg-muted font-medium' : 'hover:bg-muted/60'
      )}
      onClick={onSelect}
    >
      <ProviderLogo provider={status.provider} size="sm" />
      <span
        className={cn('min-w-0 flex-1 truncate', !status.authenticated && 'text-muted-foreground')}
      >
        {status.displayName}
      </span>
      {status.authenticated && (
        <span className="flex shrink-0 items-center gap-1.5 text-xs font-normal tabular-nums text-muted-foreground">
          {accountCount > 0 && accountCount}
          <span
            role="img"
            aria-label={t('cliproxyPage.connected')}
            title={t('cliproxyPage.connected')}
            className="size-2 rounded-full bg-success"
          />
        </span>
      )}
    </button>
  );
}

// Sidebar variant item (user-created provider variants)
function VariantSidebarItem({
  variant,
  parentAuth,
  isSelected,
  onSelect,
  onDelete,
  isDeleting,
}: {
  variant: Variant;
  parentAuth?: AuthStatus;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  isDeleting?: boolean;
}) {
  const { t } = useTranslation();

  const handleActivate = () => {
    onSelect();
  };

  return (
    <div
      role="button"
      tabIndex={0}
      className={cn(
        'group flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
        isSelected ? 'bg-muted' : 'hover:bg-muted/60'
      )}
      onClick={handleActivate}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          handleActivate();
        }
      }}
    >
      <div className="relative">
        <ProviderLogo provider={variant.provider} size="sm" />
        <GitBranch className="w-2.5 h-2.5 absolute -bottom-0.5 -right-0.5 text-muted-foreground" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm truncate">{variant.name}</span>
          <Badge variant="outline" className="text-[11px] h-4 px-1">
            {t('cliproxyPage.variant')}
          </Badge>
          <Badge variant="outline" className="text-[11px] h-4 px-1">
            {variant.target || 'claude'}
          </Badge>
        </div>
        <div className="flex items-center gap-1.5 mt-0.5">
          {parentAuth?.authenticated ? (
            <>
              <Check className="w-3 h-3 text-success" />
              <span className="text-xs text-muted-foreground truncate">
                {t('cliproxyPage.viaProvider', { provider: variant.provider })}
              </span>
            </>
          ) : (
            <>
              <X className="w-3 h-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                {t('cliproxyPage.parentNotConnected')}
              </span>
            </>
          )}
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="size-7 text-muted-foreground hover:text-destructive lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100"
        aria-label={`${t('cliproxyPage.deleteVariant')}: ${variant.name}`}
        title={t('cliproxyPage.deleteVariant')}
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        disabled={isDeleting}
      >
        <Trash2 />
      </Button>
    </div>
  );
}

// Empty state for right panel
function EmptyProviderState({
  onAddAccount,
  onCreateVariant,
}: {
  onAddAccount: () => void;
  onCreateVariant: () => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-1 items-center justify-center">
      <div className="max-w-md px-6 text-center">
        <h2 className="text-xl font-semibold mb-2">{t('cliproxyPage.emptyTitle')}</h2>
        <p className="text-muted-foreground mb-4">{t('cliproxyPage.emptyDesc')}</p>
        <p className="text-xs text-muted-foreground mb-6">
          {t('cliproxyPage.emptyControlPanelPrefix')}{' '}
          <Link to="/cliproxy/control-panel" className="text-foreground underline">
            {t('cliproxyPage.controlPanel')}
          </Link>
          .
        </p>
        <div className="flex flex-col justify-center gap-2 sm:flex-row">
          <Button onClick={onAddAccount} className="gap-2">
            <Plus className="w-4 h-4" />
            {t('cliproxyPage.addAccount')}
          </Button>
          <Button onClick={onCreateVariant} variant="outline" className="gap-2">
            <GitBranch className="w-4 h-4" />
            {t('cliproxyPage.advancedVariant')}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function CliproxyPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data: authData, isLoading: authLoading } = useCliproxyAuth();
  const { data: variantsData, isFetching } = useCliproxy();
  const { data: catalogData } = useCliproxyCatalog();
  const setDefaultMutation = useSetDefaultAccount();
  const removeMutation = useRemoveAccount();
  const pauseMutation = usePauseAccount();
  const resumeMutation = useResumeAccount();
  const soloMutation = useSoloAccount();
  const bulkPauseMutation = useBulkPauseAccounts();
  const bulkResumeMutation = useBulkResumeAccounts();
  const deleteMutation = useDeleteVariant();

  // Selection state: either a provider or a variant
  // Initialize from URL provider deep-link, fallback to localStorage.
  const [selectedProvider, setSelectedProviderState] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      const query = new URLSearchParams(window.location.search);
      const queryProvider = query.get('provider')?.trim().toLowerCase();
      if (queryProvider && isValidProvider(queryProvider)) {
        return queryProvider;
      }
      return localStorage.getItem('cliproxy-selected-provider');
    }
    return null;
  });
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [variantToDelete, setVariantToDelete] = useState<string | null>(null);
  // Deep links name a provider, so narrow screens open straight on it.
  const [detailOpen, setDetailOpen] = useState(
    () =>
      typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('provider')
  );
  const [addAccountProvider, setAddAccountProvider] = useState<{
    provider: string;
    displayName: string;
    isFirstAccount: boolean;
    account?: OAuthAccount;
  } | null>(() => {
    if (typeof window === 'undefined') {
      return null;
    }

    const query = new URLSearchParams(window.location.search);
    const queryProvider = query.get('provider')?.trim().toLowerCase();
    const action = query.get('action');

    if (action !== 'auth' || !queryProvider || !isValidProvider(queryProvider)) {
      return null;
    }

    return {
      provider: queryProvider,
      displayName: getProviderDisplayName(queryProvider),
      isFirstAccount: false,
    };
  });

  const providers = useMemo(() => authData?.authStatus || [], [authData?.authStatus]);
  const providerSections = useMemo(
    () =>
      groupProvidersBySection(providers, (status) => status.provider).map((section) => ({
        ...section,
        // Connected providers first; the sort is stable, so catalog order holds within each half.
        items: [...section.items].sort((a, b) => Number(b.authenticated) - Number(a.authenticated)),
      })),
    [providers]
  );
  const isRemoteMode = authData?.source === 'remote';
  const variants = useMemo(() => variantsData?.variants || [], [variantsData?.variants]);
  const catalogs = useMemo(() => buildUiCatalogs(catalogData?.catalogs), [catalogData?.catalogs]);
  const routingHints = catalogData?.routing ?? {};
  const fetchedCatalogsReady = Boolean(catalogData);

  // Wrapper to persist provider selection to localStorage
  const setSelectedProvider = (provider: string | null) => {
    setSelectedProviderState(provider);
    if (provider) {
      localStorage.setItem('cliproxy-selected-provider', provider);
    }
  };

  // Effective provider: prefer saved > first with accounts > first
  const effectiveProvider = useMemo(() => {
    if (selectedVariant) return null;

    // If saved/selected provider is valid, use it
    if (selectedProvider && providers.some((p) => p.provider === selectedProvider)) {
      return selectedProvider;
    }

    // Auto-select: prefer first provider with accounts (better UX)
    if (providers.length > 0) {
      const providerWithAccounts = providers.find((p) => (p.accounts?.length || 0) > 0);
      return providerWithAccounts?.provider || providers[0]?.provider || null;
    }
    return null;
  }, [selectedProvider, selectedVariant, providers]);

  const selectedStatus = providers.find((p) => p.provider === effectiveProvider);
  const selectedVariantData = variants.find((v) => v.name === selectedVariant);
  const parentAuthForVariant = selectedVariantData
    ? providers.find((p) => p.provider === selectedVariantData.provider)
    : undefined;
  const selectedAccountTarget =
    selectedVariantData && parentAuthForVariant
      ? {
          provider: selectedVariantData.provider,
          displayName: parentAuthForVariant.displayName,
          accountCount: parentAuthForVariant.accounts?.length || 0,
        }
      : selectedStatus
        ? {
            provider: selectedStatus.provider,
            displayName: selectedStatus.displayName,
            accountCount: selectedStatus.accounts?.length || 0,
          }
        : null;
  const fallbackAccountTarget = selectedVariantData
    ? {
        provider: selectedVariantData.provider,
        displayName: getProviderDisplayName(selectedVariantData.provider),
        accountCount: 0,
      }
    : selectedProvider && isValidProvider(selectedProvider)
      ? {
          provider: selectedProvider,
          displayName: getProviderDisplayName(selectedProvider),
          accountCount: 0,
        }
      : {
          provider: 'gemini',
          displayName: getProviderDisplayName('gemini'),
          accountCount: 0,
        };
  const accountSetupTarget = selectedAccountTarget ?? fallbackAccountTarget;
  const warningProvider = (selectedVariantData?.provider || selectedStatus?.provider || '')
    .toLowerCase()
    .trim();
  const showAccountSafetyWarning = warningProvider === 'gemini' || warningProvider === 'agy';

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['cliproxy'] });
    queryClient.invalidateQueries({ queryKey: ['cliproxy-auth'] });
    queryClient.invalidateQueries({ queryKey: ['cliproxy-catalog'] });
    queryClient.invalidateQueries({ queryKey: ['cliproxy-models'] });
  };

  const handlePauseToggle = (provider: string, accountId: string, paused: boolean) => {
    // Prevent rapid clicks while mutation is pending
    if (pauseMutation.isPending || resumeMutation.isPending) return;
    if (paused) {
      pauseMutation.mutate({ provider, accountId });
    } else {
      resumeMutation.mutate({ provider, accountId });
    }
  };

  const handleSoloMode = (provider: string, accountId: string) => {
    if (soloMutation.isPending) return;
    soloMutation.mutate({ provider, accountId });
  };

  const handleBulkPause = (provider: string, accountIds: string[]) => {
    if (bulkPauseMutation.isPending) return;
    bulkPauseMutation.mutate({ provider, accountIds });
  };

  const handleBulkResume = (provider: string, accountIds: string[]) => {
    if (bulkResumeMutation.isPending) return;
    bulkResumeMutation.mutate({ provider, accountIds });
  };

  const handleSelectProvider = (provider: string) => {
    setSelectedProvider(provider);
    setSelectedVariant(null);
    setDetailOpen(true);
  };

  const handleSelectVariant = (variantName: string) => {
    setSelectedVariant(variantName);
    setSelectedProvider(null);
    setDetailOpen(true);
  };

  const handleAddAccountForSelectedProvider = () => {
    setAddAccountProvider({
      provider: accountSetupTarget.provider,
      displayName: accountSetupTarget.displayName,
      isFirstAccount: accountSetupTarget.accountCount === 0,
    });
  };

  const handleReauthAccount = (
    provider: string,
    displayName: string,
    accounts: OAuthAccount[] | undefined,
    accountId: string
  ) => {
    const account = accounts?.find((candidate) => candidate.id === accountId);
    if (!account) return;

    setAddAccountProvider({
      provider,
      displayName,
      isFirstAccount: false,
      account,
    });
  };

  const list = (
    <>
      <div className="space-y-2 border-b p-3">
        <div className="flex gap-2">
          <Button size="sm" className="flex-1" onClick={handleAddAccountForSelectedProvider}>
            <Plus />
            {t('cliproxyPage.addAccount')}
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={handleRefresh}
            disabled={isFetching}
            aria-label={t('cliproxyPage.refresh')}
            title={t('cliproxyPage.refresh')}
          >
            <RefreshCw className={cn(isFetching && 'animate-spin')} />
          </Button>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => setWizardOpen(true)}
          title={t('cliproxyPage.setupActionsHint')}
        >
          <GitBranch />
          {t('cliproxyPage.advancedVariant')}
        </Button>
      </div>

      {/* Providers List */}
      {/* The list is why this rail exists, so it always keeps room above the status widget. */}
      <ScrollArea className="min-h-40 flex-1">
        <div className="p-2">
          {authLoading ? (
            <div className="space-y-1.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-9 w-full" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {providerSections.map((section) => (
                <div key={section.id}>
                  <div className="px-2 pb-1 pt-1">
                    <h2 className="text-xs font-medium">{t(section.labelKey)}</h2>
                    <p className="text-[11px] leading-snug text-muted-foreground">
                      {t(section.hintKey)}
                    </p>
                  </div>
                  <div className="space-y-0.5">
                    {section.items.map((status) => (
                      <ProviderSidebarItem
                        key={status.provider}
                        status={status}
                        isSelected={effectiveProvider === status.provider}
                        onSelect={() => handleSelectProvider(status.provider)}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Variants Section */}
          {variants.length > 0 && (
            <>
              <h2 className="mt-4 px-2 pb-1 text-xs font-medium">{t('cliproxyPage.variants')}</h2>
              <div className="space-y-1">
                {variants.map((variant) => (
                  <VariantSidebarItem
                    key={variant.name}
                    variant={variant}
                    parentAuth={providers.find((p) => p.provider === variant.provider)}
                    isSelected={selectedVariant === variant.name}
                    onSelect={() => handleSelectVariant(variant.name)}
                    onDelete={() => setVariantToDelete(variant.name)}
                    isDeleting={deleteMutation.isPending}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </ScrollArea>

      <div className="max-h-[60%] shrink-0 overflow-y-auto border-t p-2">
        <ProxyStatusWidget defaultCollapsed />
      </div>
    </>
  );

  return (
    <>
      <MasterDetail list={list} detailOpen={detailOpen} onBack={() => setDetailOpen(false)}>
        {selectedVariantData && parentAuthForVariant ? (
          <>
            <ProviderEditor
              provider={selectedVariantData.name}
              displayName={t('cliproxyPage.variantDisplay', {
                name: selectedVariantData.name,
                provider: selectedVariantData.provider,
              })}
              authStatus={parentAuthForVariant}
              catalog={catalogs[selectedVariantData.provider]}
              routing={routingHints[selectedVariantData.provider]}
              logoProvider={selectedVariantData.provider}
              baseProvider={selectedVariantData.provider}
              defaultTarget={selectedVariantData.target}
              isRemoteMode={isRemoteMode}
              port={selectedVariantData.port}
              topNotice={
                showAccountSafetyWarning ? (
                  <AccountSafetyWarningCard compact showProxySettingsLink />
                ) : undefined
              }
              onAddAccount={() =>
                setAddAccountProvider({
                  provider: selectedVariantData.provider,
                  displayName: parentAuthForVariant.displayName,
                  isFirstAccount: (parentAuthForVariant.accounts?.length || 0) === 0,
                })
              }
              onReauthAccount={(account) =>
                handleReauthAccount(
                  selectedVariantData.provider,
                  parentAuthForVariant.displayName,
                  parentAuthForVariant.accounts,
                  account.id
                )
              }
              onSetDefault={(accountId) =>
                setDefaultMutation.mutate({
                  provider: selectedVariantData.provider,
                  accountId,
                })
              }
              onRemoveAccount={(accountId) =>
                removeMutation.mutate({
                  provider: selectedVariantData.provider,
                  accountId,
                })
              }
              onPauseToggle={(accountId, paused) =>
                handlePauseToggle(selectedVariantData.provider, accountId, paused)
              }
              onSoloMode={(accountId) => handleSoloMode(selectedVariantData.provider, accountId)}
              onBulkPause={(accountIds) =>
                handleBulkPause(selectedVariantData.provider, accountIds)
              }
              onBulkResume={(accountIds) =>
                handleBulkResume(selectedVariantData.provider, accountIds)
              }
              isRemovingAccount={removeMutation.isPending}
              isPausingAccount={pauseMutation.isPending || resumeMutation.isPending}
              isSoloingAccount={soloMutation.isPending}
              isBulkPausing={bulkPauseMutation.isPending}
              isBulkResuming={bulkResumeMutation.isPending}
            />
          </>
        ) : selectedStatus ? (
          <>
            <ProviderEditor
              provider={selectedStatus.provider}
              displayName={selectedStatus.displayName}
              authStatus={selectedStatus}
              catalog={catalogs[selectedStatus.provider]}
              routing={routingHints[selectedStatus.provider]}
              isRemoteMode={isRemoteMode}
              topNotice={
                showAccountSafetyWarning ? (
                  <AccountSafetyWarningCard compact showProxySettingsLink />
                ) : undefined
              }
              onAddAccount={() =>
                setAddAccountProvider({
                  provider: selectedStatus.provider,
                  displayName: selectedStatus.displayName,
                  isFirstAccount: (selectedStatus.accounts?.length || 0) === 0,
                })
              }
              onReauthAccount={(account) =>
                handleReauthAccount(
                  selectedStatus.provider,
                  selectedStatus.displayName,
                  selectedStatus.accounts,
                  account.id
                )
              }
              onSetDefault={(accountId) =>
                setDefaultMutation.mutate({
                  provider: selectedStatus.provider,
                  accountId,
                })
              }
              onRemoveAccount={(accountId) =>
                removeMutation.mutate({
                  provider: selectedStatus.provider,
                  accountId,
                })
              }
              onPauseToggle={(accountId, paused) =>
                handlePauseToggle(selectedStatus.provider, accountId, paused)
              }
              onSoloMode={(accountId) => handleSoloMode(selectedStatus.provider, accountId)}
              onBulkPause={(accountIds) => handleBulkPause(selectedStatus.provider, accountIds)}
              onBulkResume={(accountIds) => handleBulkResume(selectedStatus.provider, accountIds)}
              isRemovingAccount={removeMutation.isPending}
              isPausingAccount={pauseMutation.isPending || resumeMutation.isPending}
              isSoloingAccount={soloMutation.isPending}
              isBulkPausing={bulkPauseMutation.isPending}
              isBulkResuming={bulkResumeMutation.isPending}
            />
          </>
        ) : (
          <EmptyProviderState
            onAddAccount={handleAddAccountForSelectedProvider}
            onCreateVariant={() => setWizardOpen(true)}
          />
        )}
      </MasterDetail>

      {/* Dialogs */}
      <ConfirmDialog
        open={variantToDelete !== null}
        title={t('cliproxyPage.deleteVariantTitle', { name: variantToDelete ?? '' })}
        description={t('cliproxyPage.deleteVariantDesc')}
        confirmText={t('cliproxyPage.deleteVariant')}
        variant="destructive"
        onCancel={() => setVariantToDelete(null)}
        onConfirm={() => {
          if (variantToDelete) deleteMutation.mutate(variantToDelete);
          if (variantToDelete === selectedVariant) setSelectedVariant(null);
          setVariantToDelete(null);
        }}
      />
      <QuickSetupWizard open={wizardOpen} onClose={() => setWizardOpen(false)} />
      <AddAccountDialog
        open={addAccountProvider !== null}
        onClose={() => setAddAccountProvider(null)}
        provider={addAccountProvider?.provider || ''}
        displayName={addAccountProvider?.displayName || ''}
        catalog={
          fetchedCatalogsReady && addAccountProvider?.provider
            ? catalogs[addAccountProvider.provider]
            : undefined
        }
        isFirstAccount={addAccountProvider?.isFirstAccount || false}
        account={addAccountProvider?.account}
      />
    </>
  );
}
