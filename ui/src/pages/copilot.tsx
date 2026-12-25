/**
 * Copilot Page - Master-Detail Layout
 * Left sidebar: Status overview + Quick actions
 * Right panel: Split-view configuration form (matches CLIProxy design)
 */

import { MasterDetail } from '@/components/layout/master-detail';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Power,
  PowerOff,
  Key,
  Server,
  Cpu,
  Download,
  Loader2,
} from 'lucide-react';
import { useCopilot } from '@/hooks/use-copilot';
import { CopilotConfigForm } from '@/components/copilot/copilot-config-form';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

// Status section component
function StatusSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="text-xs font-medium text-muted-foreground px-3">{title}</div>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

// Status item component
function StatusItem({
  icon: Icon,
  label,
  status,
  statusText,
  variant = 'default',
}: {
  icon: React.ElementType;
  label: string;
  status: boolean;
  statusText?: string;
  variant?: 'default' | 'warning';
}) {
  return (
    <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-muted/50">
      <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
      <div className="flex-1 min-w-0">
        <span className="text-sm">{label}</span>
      </div>
      <div className="flex items-center gap-1.5">
        {status ? (
          <>
            <CheckCircle2
              className={cn('w-4 h-4', variant === 'warning' ? 'text-warning' : 'text-success')}
            />
            <span
              className={cn('text-xs', variant === 'warning' ? 'text-warning' : 'text-success')}
            >
              {statusText || 'Yes'}
            </span>
          </>
        ) : (
          <>
            <XCircle className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">{statusText || 'No'}</span>
          </>
        )}
      </div>
    </div>
  );
}

// Empty state when loading
function LoadingSidebar() {
  return (
    <div className="space-y-4 p-4">
      <Skeleton className="h-8 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  );
}

export function CopilotPage() {
  const [detailOpen, setDetailOpen] = useState(false);
  const { t } = useTranslation();
  const {
    status,
    statusLoading,
    refetchStatus,
    startAuth,
    isAuthenticating,
    startDaemon,
    isStartingDaemon,
    stopDaemon,
    isStoppingDaemon,
    install,
    isInstalling,
  } = useCopilot();

  return (
    <MasterDetail
      detailOpen={detailOpen}
      onBack={() => setDetailOpen(false)}
      onOpen={() => setDetailOpen(true)}
      list={
        <>
          <div className="flex items-center justify-between gap-2 border-b p-3">
            <p className="text-xs text-muted-foreground">{t('copilotPage.subtitle')}</p>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => refetchStatus()}
              disabled={statusLoading}
              aria-label={t('cursorPage.refreshStatus')}
              title={t('cursorPage.refreshStatus')}
            >
              <RefreshCw className={cn(statusLoading && 'animate-spin')} />
            </Button>
          </div>

          {/* Status Overview */}
          <ScrollArea className="min-h-0 flex-1">
            {statusLoading ? (
              <LoadingSidebar />
            ) : (
              <div className="p-3 space-y-4">
                {/* Deprecation Banner */}
                <div className="rounded-md border border-warning/35 bg-warning/10 p-3 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-warning shrink-0" />
                    <span className="text-xs font-semibold">
                      {t('copilotPage.deprecationTitle')}
                    </span>
                  </div>
                  <ul className="text-xs text-muted-foreground space-y-0.5 pl-6 list-disc">
                    <li>{t('copilotPage.deprecationItem1')}</li>
                    <li>{t('copilotPage.deprecationItem2')}</li>
                    <li>{t('copilotPage.deprecationItem3')}</li>
                  </ul>
                </div>

                {/* Warning Banner - Disclaimer */}
                <div className="rounded-md border border-warning/35 bg-warning/10 p-3 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-warning shrink-0" />
                    <span className="text-xs font-semibold">
                      {t('copilotPage.unofficialTitle')}
                    </span>
                  </div>
                  <ul className="text-xs text-muted-foreground space-y-0.5 pl-6 list-disc">
                    <li>{t('copilotPage.unofficialItem1')}</li>
                    <li>{t('copilotPage.unofficialItem2')}</li>
                    <li>{t('copilotPage.unofficialItem3')}</li>
                  </ul>
                </div>

                {/* Setup - Binary first, then enabled status */}
                <StatusSection title={t('copilotPage.setup')}>
                  <StatusItem
                    icon={Server}
                    label="copilot-api"
                    status={status?.installed ?? false}
                    statusText={
                      status?.installed
                        ? status.version
                          ? `v${status.version}`
                          : t('copilotPage.installed')
                        : t('copilotPage.missing')
                    }
                  />
                  {!status?.installed && (
                    <Button
                      size="sm"
                      className="w-full mt-2"
                      onClick={() => install(undefined)}
                      disabled={isInstalling}
                    >
                      {isInstalling ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                          {t('copilotPage.installing')}
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5 mr-1.5" />
                          {t('copilotPage.installCopilotApi')}
                        </>
                      )}
                    </Button>
                  )}
                  {status?.installed && (
                    <StatusItem
                      icon={Power}
                      label={t('copilotPage.integration')}
                      status={status?.enabled ?? false}
                      statusText={
                        status?.enabled ? t('copilotPage.enabled') : t('copilotPage.disabled')
                      }
                    />
                  )}
                </StatusSection>

                {/* Authentication - only show after binary installed */}
                {status?.installed && (
                  <StatusSection title={t('copilotPage.auth')}>
                    <StatusItem
                      icon={Key}
                      label={t('copilotPage.github')}
                      status={status?.authenticated ?? false}
                      statusText={
                        status?.authenticated
                          ? t('copilotPage.connected')
                          : t('copilotPage.notConnected')
                      }
                    />
                    {!status?.authenticated && (
                      <Button
                        size="sm"
                        className="w-full mt-2"
                        onClick={() => startAuth()}
                        disabled={isAuthenticating}
                      >
                        {isAuthenticating
                          ? t('copilotPage.authenticating')
                          : t('copilotPage.authenticate')}
                      </Button>
                    )}
                  </StatusSection>
                )}

                {/* Daemon - only show after authenticated */}
                {status?.authenticated && (
                  <StatusSection title={t('copilotPage.daemon')}>
                    <StatusItem
                      icon={Cpu}
                      label={t('copilotPage.status')}
                      status={status?.daemon_running ?? false}
                      statusText={
                        status?.daemon_running ? t('copilotPage.running') : t('copilotPage.stopped')
                      }
                    />
                    <div className="px-3 py-1 text-xs text-muted-foreground">
                      {t('copilotPage.port')}: {status?.port ?? 4141}
                    </div>
                    <div className="px-1">
                      {status?.daemon_running ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full"
                          onClick={() => stopDaemon()}
                          disabled={isStoppingDaemon}
                        >
                          <PowerOff className="w-3.5 h-3.5 mr-1.5" />
                          {isStoppingDaemon ? t('copilotPage.stopping') : t('copilotPage.stop')}
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full"
                          onClick={() => startDaemon()}
                          disabled={isStartingDaemon}
                        >
                          <Power className="w-3.5 h-3.5 mr-1.5" />
                          {isStartingDaemon ? t('copilotPage.starting') : t('copilotPage.start')}
                        </Button>
                      )}
                    </div>
                  </StatusSection>
                )}
              </div>
            )}
          </ScrollArea>

          {/* Footer */}
          <div className="p-3 border-t bg-background text-xs text-muted-foreground">
            <div className="flex items-center justify-between">
              <span>{t('copilotPage.proxy')}</span>
              {status?.daemon_running ? (
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-success" />
                  {t('copilotPage.active')}
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <XCircle className="w-3 h-3 text-muted-foreground" />
                  {t('copilotPage.inactive')}
                </span>
              )}
            </div>
          </div>
        </>
      }
    >
      <CopilotConfigForm />
    </MasterDetail>
  );
}
