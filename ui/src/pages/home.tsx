import { useNavigate } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CapacityBoard } from '@/components/home/capacity-board';
import { RecentErrors } from '@/components/home/recent-errors';
import { StatusStrip } from '@/components/home/status-strip';
import { AuthMonitor } from '@/components/monitoring/auth-monitor';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useSharedSummary } from '@/hooks/use-shared';

export function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: shared } = useSharedSummary();

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 p-4 sm:p-6">
      <StatusStrip />

      {shared?.symlinkStatus && !shared.symlinkStatus.valid && (
        <Alert variant="warning">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>{t('home.configurationRequired')}</AlertTitle>
          <AlertDescription>
            {shared.symlinkStatus.message}. {t('sharedPage.runSync')}
          </AlertDescription>
        </Alert>
      )}

      <CapacityBoard />
      <AuthMonitor />
      <RecentErrors
        onOpen={(name) => navigate(`/logs?tab=errors&log=${encodeURIComponent(name)}`)}
      />
    </div>
  );
}
