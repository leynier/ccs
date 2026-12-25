/**
 * Accounts Page
 * Dashboard parity: Auth profile CRUD operations
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, ChevronRight, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { AccountsTable } from '@/components/account/accounts-table';
import { AccountRouteGuideCard } from '@/components/account/account-route-guide-card';
import { ContinuityOverview } from '@/components/account/continuity-overview';
import { CreateAuthProfileDialog } from '@/components/account/create-auth-profile-dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAccounts, useConfirmLegacyAccountPolicies } from '@/hooks/use-accounts';

export function AccountsPage() {
  const { t } = useTranslation();
  const { data, isLoading } = useAccounts();
  const confirmLegacyMutation = useConfirmLegacyAccountPolicies();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const accounts = data?.accounts || [];
  const isolatedCount = data?.isolatedCount || 0;
  const sharedPeerGroups = data?.sharedPeerGroups || [];
  const deeperReadyGroups = data?.deeperReadyGroups || [];
  const plainCcsLane = data?.plainCcsLane || null;
  const legacyContextCount = data?.legacyContextCount || 0;
  const legacyContinuityCount = data?.legacyContinuityCount || 0;
  const legacyTargets = accounts.filter(
    (account) => account.context_inferred || account.continuity_inferred
  );

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-[65ch] text-sm text-muted-foreground">{t('accountsPage.intro')}</p>
        <div className="flex flex-wrap gap-2 max-sm:w-full max-sm:flex-row-reverse max-sm:*:flex-1">
          <Button variant="outline" asChild>
            <Link to="/cliproxy?provider=claude">
              {t('accountsPage.openCliProxyClaudePool')}
              <ArrowRight />
            </Link>
          </Button>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus />
            {t('accountsPage.createAccount')}
          </Button>
        </div>
      </div>

      {legacyTargets.length > 0 && (
        <Alert variant="warning">
          <AlertTriangle className="size-4" />
          <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
            <div>
              {legacyContextCount > 0 && (
                <p>{t('accountsPage.legacyContextPending', { count: legacyContextCount })}</p>
              )}
              {legacyContinuityCount > 0 && (
                <p>{t('accountsPage.legacyContinuityPending', { count: legacyContinuityCount })}</p>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => confirmLegacyMutation.mutate(legacyTargets)}
              disabled={confirmLegacyMutation.isPending}
            >
              {confirmLegacyMutation.isPending
                ? t('accountsPage.confirmingLegacy')
                : t('accountsPage.confirmLegacy', { count: legacyTargets.length })}
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <Skeleton className="h-56 w-full rounded-lg" />
      ) : accounts.length === 0 ? (
        <section className="flex flex-col items-start gap-3 rounded-lg border bg-card p-6">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">{t('accountsPage.emptyTitle')}</h2>
            <p className="max-w-[65ch] text-sm text-muted-foreground">
              {t('accountsTable.noAccounts')}
            </p>
          </div>
          <Button onClick={() => setCreateDialogOpen(true)}>
            {t('accountsPage.createAccount')}
          </Button>
        </section>
      ) : (
        <AccountsTable
          data={accounts}
          defaultAccount={data?.default ?? null}
          groupSummaries={data?.groupSummaries || []}
          plainCcsLane={plainCcsLane}
        />
      )}

      {/* Reference material: useful once, so it stays out of the way of the accounts themselves. */}
      <details className="group rounded-lg border bg-card">
        <summary className="flex list-none items-center gap-2 px-4 py-3 text-sm font-medium outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
          <ChevronRight
            aria-hidden
            className="size-4 text-muted-foreground transition-transform group-open:rotate-90"
          />
          {t('accountsPage.sharingGuide')}
        </summary>
        <div className="space-y-6 border-t p-4 sm:p-5">
          <ContinuityOverview
            totalAccounts={accounts.length}
            primaryAccountName={accounts.length === 1 ? accounts[0]?.name : null}
            isolatedCount={isolatedCount}
            sharedStandardCount={data?.sharedStandardCount || 0}
            deeperSharedCount={data?.deeperSharedCount || 0}
            sharedAloneCount={data?.sharedAloneCount || 0}
            sharedPeerAccountCount={data?.sharedPeerAccountCount || 0}
            deeperReadyAccountCount={data?.deeperReadyAccountCount || 0}
            sharedGroups={data?.sharedGroups || []}
            sharedPeerGroups={sharedPeerGroups}
            deeperReadyGroups={deeperReadyGroups}
            legacyTargetCount={legacyTargets.length}
            cliproxyCount={data?.cliproxyCount || 0}
            plainCcsLane={plainCcsLane}
          />
          <AccountRouteGuideCard
            totalAccounts={accounts.length}
            isolatedCount={isolatedCount}
            sharedPeerGroups={sharedPeerGroups}
            deeperReadyGroups={deeperReadyGroups}
          />
        </div>
      </details>

      <CreateAuthProfileDialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} />
    </div>
  );
}
