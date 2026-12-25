import { ArrowLeft, Pause, Play } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PRIVACY_BLUR_CLASS } from '@/contexts/privacy-context';
import { formatAccountDisplayName } from '@/lib/account-identity';
import { cn } from '@/lib/utils';
import type { ProviderStats } from '../types';
import { getSuccessRate } from '../utils';

interface AccountTrafficListProps {
  stats: ProviderStats;
  privacyMode: boolean;
  isPausingAccount: boolean;
  onBack: () => void;
  onPauseToggle: (accountIds: string[], paused: boolean) => void;
}

/** The flow diagram needs width to draw its links; phones get the same numbers as rows. */
export function AccountTrafficList({
  stats,
  privacyMode,
  isPausingAccount,
  onBack,
  onPauseToggle,
}: AccountTrafficListProps) {
  const { t } = useTranslation();
  const accounts = [...stats.accounts].sort(
    (a, b) => b.successCount + b.failureCount - (a.successCount + a.failureCount)
  );

  return (
    <div>
      <div className="flex items-center gap-2 border-b px-2 py-1">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft />
          {t('authMonitor.backToProviders')}
        </Button>
        <h3 className="ml-auto truncate pr-2 text-sm font-medium">{stats.displayName}</h3>
      </div>
      <ul className="divide-y">
        {accounts.map((account) => {
          const name = formatAccountDisplayName(
            account.id,
            account.email,
            account.tokenFile,
            account.nickname
          );
          const total = account.successCount + account.failureCount;
          const rate = getSuccessRate(account.successCount, account.failureCount);
          const toggleLabel = account.paused
            ? t('accountCard.resumeAccount')
            : t('accountCard.pauseAccount');

          return (
            <li key={account.id} className="flex items-center gap-3 px-4 py-3">
              <div className={cn('min-w-0 flex-1', account.paused && 'opacity-65')}>
                <p className="flex items-center gap-2 text-sm font-medium">
                  <span className={cn('truncate', privacyMode && PRIVACY_BLUR_CLASS)}>{name}</span>
                  {account.paused && <Badge variant="outline">{t('capacity.paused')}</Badge>}
                </p>
                <p className="text-xs tabular-nums text-muted-foreground">
                  {t('authMonitor.requestsCount', { count: total })}
                  {account.failureCount > 0 && (
                    <span className="ml-2 text-destructive">
                      {t('authMonitor.failedCount', { count: account.failureCount })}
                    </span>
                  )}
                </p>
              </div>
              {total > 0 && (
                <span
                  className={cn(
                    'text-sm font-medium tabular-nums',
                    rate < 80 ? 'text-destructive' : rate < 95 && 'text-warning'
                  )}
                  aria-label={`${t('authMonitor.successRate')}: ${rate}%`}
                >
                  {rate}%
                </span>
              )}
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground"
                disabled={isPausingAccount}
                aria-label={privacyMode ? toggleLabel : `${toggleLabel}: ${name}`}
                onClick={() => onPauseToggle(account.memberIds ?? [account.id], !account.paused)}
              >
                {account.paused ? <Play /> : <Pause />}
              </Button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
