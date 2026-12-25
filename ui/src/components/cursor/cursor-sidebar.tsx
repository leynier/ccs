import type { ElementType, ReactNode } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  Key,
  Loader2,
  Play,
  Power,
  PowerOff,
  RefreshCw,
  Server,
  ShieldCheck,
  XCircle,
  Zap,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { DEFAULT_CURSOR_PORT } from '@/lib/default-ports';
import { cn } from '@/lib/utils';

interface CursorProbeResultView {
  ok: boolean;
  stage: string;
  status: number;
  duration_ms: number;
  model?: string;
  message: string;
}

interface CursorStatusView {
  enabled?: boolean;
  authenticated?: boolean;
  token_expired?: boolean;
  auth_method?: string | null;
  daemon_running?: boolean;
  port?: number;
}

function StatusItem({
  icon: Icon,
  label,
  ok,
  detail,
}: {
  icon: ElementType;
  label: string;
  ok: boolean;
  detail: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-muted/50 px-3 py-2">
      <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm">{label}</p>
      </div>
      <div className="flex items-center gap-1.5">
        {ok ? (
          <CheckCircle2 className="h-4 w-4 text-success" />
        ) : (
          <XCircle className="h-4 w-4 text-muted-foreground" />
        )}
        <span
          className={cn('text-xs', ok ? 'text-success' : 'text-muted-foreground')}
          title={detail}
        >
          {detail}
        </span>
      </div>
    </div>
  );
}

export function CursorSidebar({
  status,
  configPort,
  statusLoading,
  integrationBadge,
  visibleProbeResult,
  canStart,
  isUpdatingConfig,
  isAutoDetectingAuth,
  isRunningProbe,
  isStartingDaemon,
  isStoppingDaemon,
  onRefetchStatus,
  onNavigateCliproxyAuth,
  onNavigateCliproxyCursor,
  onToggleEnabled,
  onAutoDetectAuth,
  onOpenManualAuth,
  onRunProbe,
  onStartDaemon,
  onStopDaemon,
}: {
  status?: CursorStatusView;
  configPort?: number;
  statusLoading: boolean;
  integrationBadge: ReactNode;
  visibleProbeResult: CursorProbeResultView | null;
  canStart: boolean;
  isUpdatingConfig: boolean;
  isAutoDetectingAuth: boolean;
  isRunningProbe: boolean;
  isStartingDaemon: boolean;
  isStoppingDaemon: boolean;
  onRefetchStatus: () => void;
  onNavigateCliproxyAuth: () => void;
  onNavigateCliproxyCursor: () => void;
  onToggleEnabled: (enabled: boolean) => void;
  onAutoDetectAuth: () => void;
  onOpenManualAuth: () => void;
  onRunProbe: () => void;
  onStartDaemon: () => void;
  onStopDaemon: () => void;
}) {
  const { t } = useTranslation();

  return (
    <>
      <div className="flex items-center justify-between gap-2 border-b p-3">
        <div className="flex min-w-0 items-center gap-2">{integrationBadge}</div>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onRefetchStatus}
          disabled={statusLoading}
          aria-label={t('cursorPage.refreshStatus')}
          title={t('cursorPage.refreshStatus')}
        >
          <RefreshCw className={cn(statusLoading && 'animate-spin')} />
        </Button>
      </div>

      <ScrollArea className="min-h-0 flex-1">
        <div className="p-3 space-y-4">
          <div className="rounded-md border border-warning/35 bg-warning/10 p-3 space-y-1.5">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning shrink-0" />
              <span className="text-xs font-semibold">{t('cursorPage.unofficialTitle')}</span>
            </div>
            <ul className="text-xs text-muted-foreground space-y-0.5 pl-6 list-disc">
              <li>{t('cursorPage.unofficialItem1')}</li>
              <li>{t('cursorPage.unofficialItem2')}</li>
              <li>{t('cursorPage.unofficialItem3')}</li>
            </ul>
          </div>

          <div className="rounded-md border border-border/70 bg-background/90 p-3 space-y-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-muted-foreground">
                {t('cursorPage.supportedPathTitle')}
              </p>
              <p className="text-xs text-muted-foreground">{t('cursorPage.supportedPathDesc')}</p>
            </div>
            <div className="grid gap-2">
              <Button size="sm" className="w-full" onClick={onNavigateCliproxyAuth}>
                <Key className="w-3.5 h-3.5 mr-1.5" />
                {t('cursorPage.startCliproxyAuth')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={onNavigateCliproxyCursor}
              >
                <Zap className="w-3.5 h-3.5 mr-1.5" />
                {t('cursorPage.openCliproxyCursor')}
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <StatusItem
              icon={ShieldCheck}
              label={t('cursorPage.integration')}
              ok={Boolean(status?.enabled)}
              detail={status?.enabled ? t('cursorPage.enabled') : t('cursorPage.disabled')}
            />
            <StatusItem
              icon={Key}
              label={t('cursorPage.authentication')}
              ok={Boolean(status?.authenticated && !status?.token_expired)}
              detail={
                status?.authenticated
                  ? status?.token_expired
                    ? t('cursorPage.expired')
                    : (status.auth_method ?? t('cursorPage.connected'))
                  : t('cursorPage.notConnected')
              }
            />
            <StatusItem
              icon={Server}
              label={t('cursorPage.daemon')}
              ok={Boolean(status?.daemon_running)}
              detail={status?.daemon_running ? t('cursorPage.running') : t('cursorPage.stopped')}
            />
          </div>

          <div className="rounded-md border bg-background/80 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Code2 className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-xs font-semibold text-muted-foreground">
                  {t('cursorPage.liveProbe')}
                </span>
              </div>
              <Badge
                variant={visibleProbeResult ? 'outline' : 'secondary'}
                className={cn(
                  visibleProbeResult?.ok && 'border-success/40 text-success',
                  visibleProbeResult &&
                    !visibleProbeResult.ok &&
                    'border-destructive/40 text-destructive'
                )}
              >
                {visibleProbeResult
                  ? visibleProbeResult.ok
                    ? t('cursorPage.probeSucceeded')
                    : t('cursorPage.probeFailed')
                  : t('cursorPage.probeNotRun')}
              </Badge>
            </div>

            {visibleProbeResult ? (
              <div className="space-y-1 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">{t('cursorPage.probeStage')}</span>
                  <span className="font-mono">{visibleProbeResult.stage}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">{t('cursorPage.probeHttpStatus')}</span>
                  <span className="font-mono">{visibleProbeResult.status}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">{t('cursorPage.probeDuration')}</span>
                  <span className="font-mono">{visibleProbeResult.duration_ms} ms</span>
                </div>
                {visibleProbeResult.model ? (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">{t('cursorPage.probeModel')}</span>
                    <span className="font-mono text-[11px] text-right break-all">
                      {visibleProbeResult.model}
                    </span>
                  </div>
                ) : null}
                <div className="space-y-1 pt-1">
                  <span className="text-muted-foreground">{t('cursorPage.probeMessage')}</span>
                  <p className="text-[11px] leading-relaxed break-words">
                    {visibleProbeResult.message}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">{t('cursorPage.probeNotRun')}</p>
            )}

            <p className="text-[11px] text-muted-foreground">
              {t('cursorPage.probeLocalReadinessHint')}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">{t('cursorPage.actions')}</p>

            {status?.enabled ? (
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => onToggleEnabled(false)}
                disabled={isUpdatingConfig}
              >
                <PowerOff className="w-3.5 h-3.5 mr-1.5" />
                {t('cursorPage.disableIntegration')}
              </Button>
            ) : (
              <Button
                size="sm"
                className="w-full"
                onClick={() => onToggleEnabled(true)}
                disabled={isUpdatingConfig}
              >
                <Power className="w-3.5 h-3.5 mr-1.5" />
                {t('cursorPage.enableIntegration')}
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={onAutoDetectAuth}
              disabled={isAutoDetectingAuth}
            >
              {isAutoDetectingAuth ? (
                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
              ) : (
                <Key className="w-3.5 h-3.5 mr-1.5" />
              )}
              {t('cursorPage.autoDetectAuth')}
            </Button>

            <Button variant="outline" size="sm" className="w-full" onClick={onOpenManualAuth}>
              <Key className="w-3.5 h-3.5 mr-1.5" />
              {t('cursorPage.manualAuthImport')}
            </Button>

            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={onRunProbe}
              disabled={isRunningProbe}
            >
              {isRunningProbe ? (
                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
              ) : (
                <Code2 className="w-3.5 h-3.5 mr-1.5" />
              )}
              {isRunningProbe
                ? t('cursorPage.probing')
                : visibleProbeResult
                  ? t('cursorPage.rerunLiveProbe')
                  : t('cursorPage.runLiveProbe')}
            </Button>

            {status?.daemon_running ? (
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={onStopDaemon}
                disabled={isStoppingDaemon}
              >
                {isStoppingDaemon ? (
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                ) : (
                  <PowerOff className="w-3.5 h-3.5 mr-1.5" />
                )}
                {t('cursorPage.stopDaemon')}
              </Button>
            ) : (
              <Button size="sm" className="w-full" onClick={onStartDaemon} disabled={!canStart}>
                {isStartingDaemon ? (
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5 mr-1.5" />
                )}
                {t('cursorPage.startDaemon')}
              </Button>
            )}
          </div>
        </div>
      </ScrollArea>

      <div className="p-3 border-t bg-background text-xs text-muted-foreground">
        <div className="flex items-center justify-between">
          <span>{t('cursorPage.port')}</span>
          <span>{status?.port ?? configPort ?? DEFAULT_CURSOR_PORT}</span>
        </div>
      </div>
    </>
  );
}
