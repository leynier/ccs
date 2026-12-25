import { Shield, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

const DISMISSED_KEY = 'ccs-dashboard:local-notice-dismissed';

function readDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISSED_KEY) === 'true';
  } catch {
    return false;
  }
}

/**
 * Data-locality notice. The "runs locally" copy is only true for loopback
 * sessions, so authenticated remote sessions see nothing.
 */
export function LocalhostDisclaimer() {
  const [dismissed, setDismissed] = useState(readDismissed);
  const { authEnabled, authConfigured, isLocalAccess, loading } = useAuth();
  const { t } = useTranslation();

  const isRemoteReadonly = !isLocalAccess && !authEnabled;

  if (loading || (!isRemoteReadonly && (dismissed || !isLocalAccess))) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISSED_KEY, 'true');
    } catch {
      // Storage can be unavailable (private mode); the notice returns next visit.
    }
  };

  const message = isRemoteReadonly ? (
    <>
      {authConfigured ? (
        <>
          <span className="hidden sm:inline">
            {t('localhostDisclaimer.remoteReadonlyAuthDisabledLong')}
          </span>
          <span className="sm:hidden">
            {t('localhostDisclaimer.remoteReadonlyAuthDisabledShort')}
          </span>
        </>
      ) : (
        <>
          <span className="hidden sm:inline">
            {t('localhostDisclaimer.remoteReadonlySetupLong')}
          </span>
          <span className="sm:hidden">{t('localhostDisclaimer.remoteReadonlySetupShort')}</span>
        </>
      )}
    </>
  ) : (
    <>
      <span className="hidden sm:inline">{t('localhostDisclaimer.localLong')}</span>
      <span className="sm:hidden">{t('localhostDisclaimer.localShort')}</span>
    </>
  );

  return (
    <div
      className={cn(
        'flex w-full items-center gap-2 border-t px-4 py-1.5 text-xs',
        isRemoteReadonly ? 'bg-warning/10 text-foreground' : 'bg-card text-muted-foreground'
      )}
    >
      <Shield
        aria-hidden
        className={cn('size-4 shrink-0', isRemoteReadonly ? 'text-warning' : 'text-success')}
      />
      <p className="min-w-0 flex-1">{message}</p>
      {!isRemoteReadonly && (
        <Button
          variant="ghost"
          size="icon"
          className="size-6"
          onClick={dismiss}
          aria-label={t('localhostDisclaimer.dismiss')}
        >
          <X />
        </Button>
      )}
    </div>
  );
}
