import { Shield, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

const SEEN_KEY = 'ccs-dashboard:local-notice-dismissed';

function readSeen(): boolean {
  try {
    return localStorage.getItem(SEEN_KEY) === 'true';
  } catch {
    return false;
  }
}

/**
 * Data-locality notice. The "runs locally" copy is only true for loopback
 * sessions, so authenticated remote sessions see nothing. It introduces the
 * dashboard once per browser: showing it is enough to retire it, closed or not.
 */
export function LocalhostDisclaimer() {
  const [dismissed, setDismissed] = useState(readSeen);
  const { authEnabled, authConfigured, isLocalAccess, loading } = useAuth();
  const { t } = useTranslation();

  const isRemoteReadonly = !isLocalAccess && !authEnabled;

  const showLocalNotice = !loading && isLocalAccess && !dismissed;

  useEffect(() => {
    if (!showLocalNotice) return;
    try {
      localStorage.setItem(SEEN_KEY, 'true');
    } catch {
      // Storage can be unavailable (private mode); the notice returns next visit.
    }
  }, [showLocalNotice]);

  if (loading || (!isRemoteReadonly && !showLocalNotice)) return null;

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
          className="size-7"
          onClick={() => setDismissed(true)}
          aria-label={t('localhostDisclaimer.dismiss')}
        >
          <X />
        </Button>
      )}
    </div>
  );
}
