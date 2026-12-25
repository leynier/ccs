import { copyToClipboard } from '@/lib/clipboard';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clipboard,
  Info,
  RefreshCw,
  Settings,
  Terminal,
  XCircle,
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { getClientPlatformKey } from '@/lib/platform';
import { cn } from '@/lib/utils';
import { useBrowserConfig, useRawConfig } from '../../hooks';
import type { BrowserConfig, BrowserEvalMode } from '../../types';

// --- Constants & Helpers ---

function parsePortDraft(value: string): number | null {
  if (!/^\d+$/.test(value.trim())) return null;
  const port = Number.parseInt(value.trim(), 10);
  if (port < 1 || port > 65535) return null;
  return port;
}

const BROWSER_EVAL_MODE_OPTIONS: BrowserEvalMode[] = ['disabled', 'readonly', 'readwrite'];

function getBrowserEvalModeLabel(t: ReturnType<typeof useTranslation>['t'], mode: BrowserEvalMode) {
  return t(`settingsPage.browserSection.evalMode.options.${mode}`);
}

function buildLaunchCommand(
  userDataDir: string,
  devtoolsPort: number,
  platform: 'darwin' | 'linux' | 'win32'
): string {
  const quotedPath = JSON.stringify(userDataDir);
  if (platform === 'darwin') {
    return `open -na "Google Chrome" --args --remote-debugging-port=${devtoolsPort} --user-data-dir=${quotedPath}`;
  }
  if (platform === 'win32') {
    return `chrome.exe --remote-debugging-port=${devtoolsPort} --user-data-dir=${quotedPath}`;
  }
  return `google-chrome --remote-debugging-port=${devtoolsPort} --user-data-dir=${quotedPath}`;
}

// --- High-End Components ---

/**
 * Double-Bezel Card Pattern
 * Machined hardware look with nested enclosures
 */
function DoubleBezelCard({
  children,
  className,
  title,
  description,
  badge,
  action,
}: {
  children: React.ReactNode;
  className?: string;
  title?: string;
  description?: string;
  badge?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className={cn('rounded-lg border bg-card', className)}>
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold">{title}</h3>
              {badge}
            </div>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
          {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
        </div>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

/** Current readiness and the next step to reach it. */
function StatusStrip({
  state,
  title,
  detail,
  nextStep,
}: {
  state: string;
  title: string;
  detail: string;
  nextStep: string;
}) {
  const { t } = useTranslation();
  const isReady = state === 'ready' || state === 'enabled';
  const isError = !isReady && state !== 'disabled';

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-lg border p-4 ',
        isReady
          ? 'border-success/20 bg-success/[0.03]'
          : isError
            ? 'border-warning/20 bg-warning/[0.03]'
            : 'border-border/60 bg-muted/30'
      )}
    >
      <div className="flex items-start gap-4">
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ',
            isReady
              ? 'bg-success/10 text-success'
              : isError
                ? 'bg-warning/10 text-warning'
                : 'bg-muted text-muted-foreground'
          )}
        >
          {isReady ? (
            <CheckCircle2 size={24} />
          ) : isError ? (
            <AlertCircle size={24} />
          ) : (
            <XCircle size={24} />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-muted-foreground">
              {t('settingsPage.browserSection.readiness')}
            </span>
          </div>
          <h4 className="font-medium text-foreground">{title}</h4>
          <p className="text-sm leading-relaxed text-muted-foreground">{detail}</p>
          {nextStep && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-border/50 bg-muted/35 p-3">
              <ArrowRight size={14} className="mt-0.5 shrink-0 text-primary" />
              <p className="text-xs leading-normal">
                <span className="font-semibold text-primary">
                  {t('settingsPage.browserSection.nextStep')}:
                </span>{' '}
                {nextStep}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Diagnostics Accordion
 * Pushes secondary details lower in the hierarchy
 */
function DiagnosticsSection({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <Collapsible
      open={isOpen}
      onOpenChange={setIsOpen}
      className="overflow-hidden rounded-lg border border-border/60 bg-muted/20"
    >
      <CollapsibleTrigger asChild>
        <button className="flex w-full items-center justify-between px-6 py-4 text-sm font-medium transition-colors hover:bg-muted/40">
          <div className="flex items-center gap-2">
            <Settings size={16} className="text-muted-foreground" />
            {title}
          </div>
          <ChevronDown
            size={16}
            className={cn('transition-transform duration-300', isOpen && 'rotate-180')}
          />
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="border-t border-border/60 px-6 py-6">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  );
}

// --- Main Section ---

export default function BrowserSection() {
  const { t } = useTranslation();
  const { fetchRawConfig } = useRawConfig();
  const {
    config,
    status,
    loading,
    statusLoading,
    saving,
    error,
    success,
    fetchConfig,
    fetchStatus,
    saveConfig,
  } = useBrowserConfig();

  const [draft, setDraft] = useState<BrowserConfig | null>(null);
  const [claudePortDraft, setClaudePortDraft] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  useEffect(() => {
    void fetchConfig();
  }, [fetchConfig]);

  useEffect(() => {
    if (!actionMessage && !success) return;
    const timer = window.setTimeout(() => setActionMessage(null), 2500);
    return () => window.clearTimeout(timer);
  }, [actionMessage, success]);

  const effectiveConfig = draft ?? config;
  const preferredLaunchCommand = useMemo(() => {
    if (!effectiveConfig) return '';
    return buildLaunchCommand(
      effectiveConfig.claude.userDataDir,
      effectiveConfig.claude.devtoolsPort,
      getClientPlatformKey()
    );
  }, [effectiveConfig]);

  const displayedClaudePort =
    claudePortDraft ?? String(effectiveConfig?.claude.devtoolsPort ?? 9222);
  const claudePort = parsePortDraft(displayedClaudePort);
  const claudePortInvalid = displayedClaudePort.trim().length > 0 && claudePort === null;

  const hasClaudeChanges =
    config !== null &&
    effectiveConfig !== null &&
    (config.claude.enabled !== effectiveConfig.claude.enabled ||
      config.claude.userDataDir !== effectiveConfig.claude.userDataDir ||
      config.claude.devtoolsPort !== claudePort ||
      config.claude.evalMode !== effectiveConfig.claude.evalMode);
  const hasCodexChanges =
    config !== null &&
    effectiveConfig !== null &&
    (config.codex.enabled !== effectiveConfig.codex.enabled ||
      config.codex.evalMode !== effectiveConfig.codex.evalMode);

  const refreshAll = useCallback(async () => {
    setActionMessage(null);
    setDraft(null);
    setClaudePortDraft(null);
    await Promise.all([fetchConfig(), fetchRawConfig()]);
  }, [fetchConfig, fetchRawConfig]);

  const refreshStatus = useCallback(async () => {
    const nextStatus = await fetchStatus();
    if (nextStatus) {
      setActionMessage(t('settingsPage.browserSection.messages.statusRefreshed'));
    }
  }, [fetchStatus, t]);

  const saveClaudeSettings = useCallback(async () => {
    if (!effectiveConfig || claudePort === null) return;
    const saved = await saveConfig({
      claude: {
        enabled: effectiveConfig.claude.enabled,
        userDataDir: effectiveConfig.claude.userDataDir.trim(),
        devtoolsPort: claudePort,
        evalMode: effectiveConfig.claude.evalMode,
      },
    });
    if (saved) {
      await fetchRawConfig();
      setActionMessage(null);
      setDraft(null);
      setClaudePortDraft(null);
    }
  }, [claudePort, effectiveConfig, fetchRawConfig, saveConfig]);

  const saveCodexSettings = useCallback(async () => {
    if (!effectiveConfig) return;
    const saved = await saveConfig({
      codex: {
        enabled: effectiveConfig.codex.enabled,
        evalMode: effectiveConfig.codex.evalMode,
      },
    });
    if (saved) {
      await fetchRawConfig();
      setActionMessage(null);
      setDraft(null);
      setClaudePortDraft(null);
    }
  }, [effectiveConfig, fetchRawConfig, saveConfig]);

  const copyLaunchCommand = useCallback(async () => {
    if (!preferredLaunchCommand) return;
    if (!(await copyToClipboard(preferredLaunchCommand))) return;
    setActionMessage(t('settingsPage.browserSection.messages.launchCommandCopied'));
  }, [preferredLaunchCommand, t]);

  // -- Render Helpers --

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-muted-foreground">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          >
            <RefreshCw size={32} />
          </motion.div>
          <span className="text-sm font-medium opacity-60">{t('settings.loading')}</span>
        </div>
      </div>
    );
  }

  if (!config || !status || !effectiveConfig) {
    return (
      <div className="p-8">
        <Alert variant="destructive" className="rounded-lg p-8 shadow-xl">
          <XCircle size={24} />
          <AlertDescription className="mt-2 text-md leading-relaxed">
            {error ?? t('settingsPage.browserSection.description')}
          </AlertDescription>
          <div className="mt-6">
            <Button variant="outline" onClick={refreshAll}>
              <RefreshCw className="mr-2 h-4 w-4" />
              {t('sharedPage.retry')}
            </Button>
          </div>
        </Alert>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      {/* Toast Notification Surface */}
      <AnimatePresence>
        {(error || success || actionMessage) && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="absolute left-1/2 top-6 z-50 -translate-x-1/2"
          >
            {error ? (
              <div className="flex items-center gap-3 rounded-full border border-destructive/20 bg-card/95 px-6 py-2.5 text-sm font-medium text-destructive shadow-2xl">
                <XCircle size={18} />
                {error}
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-full border border-success/20 bg-card/95 px-6 py-2.5 text-sm font-medium text-success shadow-2xl">
                <CheckCircle2 size={18} />
                {actionMessage ?? t('commonToast.settingsSaved')}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <ScrollArea className="min-h-0 flex-1">
        <div className="max-w-4xl space-y-5 p-4 sm:p-5">
          {/* Header Section */}
          <motion.div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div>
                  <h3 className="sr-only">{t('settingsPage.browserSection.title')}</h3>
                  <p className="text-sm text-muted-foreground">
                    {t('settingsPage.browserSection.description')}
                  </p>
                </div>
              </div>
            </div>
            <Button variant="outline" onClick={refreshAll} disabled={saving || loading}>
              <RefreshCw className={cn('mr-2 h-4 w-4', statusLoading && 'animate-spin')} />
              {t('settings.refresh')}
            </Button>
          </motion.div>

          <motion.div>
            <Alert className="items-center">
              <Info className="h-5 w-5 text-primary" />
              <AlertDescription className="ml-2 text-sm">
                <span className="font-semibold text-primary/80">
                  {t('settingsPage.browserSection.primaryTitle')}
                </span>{' '}
                {t('settingsPage.browserSection.primaryDescription')}
              </AlertDescription>
            </Alert>
          </motion.div>

          {/* Claude Lane Card */}
          <motion.div>
            <DoubleBezelCard
              title={t('settingsPage.browserSection.claude.title')}
              description={t('settingsPage.browserSection.claude.description')}
              action={
                <div className="flex flex-wrap items-center gap-2 max-sm:w-full">
                  <div className="flex items-center gap-2 pr-2 max-sm:w-full max-sm:justify-between">
                    <Label
                      htmlFor="browser-claude-enabled"
                      className="cursor-pointer text-xs font-semibold leading-none"
                    >
                      {effectiveConfig.claude.enabled ? 'Enabled' : 'Disabled'}
                    </Label>
                    <Switch
                      id="browser-claude-enabled"
                      checked={effectiveConfig.claude.enabled}
                      onCheckedChange={(next) =>
                        setDraft((current) =>
                          updateClaudeDraft(current ?? effectiveConfig, { enabled: next })
                        )
                      }
                    />
                  </div>
                  <Button
                    onClick={saveClaudeSettings}
                    disabled={saving || claudePortInvalid || !hasClaudeChanges}
                  >
                    {saving ? (
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 size={16} className="mr-2" />
                    )}
                    {t('settingsPage.browserSection.actions.saveClaude')}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={refreshStatus}
                    disabled={saving || statusLoading || hasClaudeChanges || claudePortInvalid}
                  >
                    <Terminal size={16} className="mr-2" />
                    {t('settingsPage.browserSection.actions.testConnection')}
                  </Button>
                </div>
              }
            >
              <div className="grid gap-5">
                <StatusStrip
                  state={status.claude.state}
                  title={status.claude.title}
                  detail={status.claude.detail}
                  nextStep={status.claude.nextStep}
                />

                <div className="grid gap-5 lg:grid-cols-2">
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <Label
                        htmlFor="browser-claude-user-data-dir"
                        className="text-sm font-semibold text-muted-foreground"
                      >
                        {t('settingsPage.browserSection.claude.userDataDir')}
                      </Label>
                      <Input
                        id="browser-claude-user-data-dir"
                        value={effectiveConfig.claude.userDataDir}
                        onChange={(event) =>
                          setDraft((current) =>
                            updateClaudeDraft(current ?? effectiveConfig, {
                              userDataDir: event.target.value,
                            })
                          )
                        }
                        className="rounded-lg border-border/70 bg-background/85"
                        placeholder={status.claude.recommendedUserDataDir}
                      />
                      <p className="text-xs text-muted-foreground">
                        {t('settingsPage.browserSection.claude.userDataDirHint')}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <Label
                        htmlFor="browser-claude-devtools-port"
                        className="text-sm font-semibold text-muted-foreground"
                      >
                        {t('settingsPage.browserSection.claude.devtoolsPort')}
                      </Label>
                      <Input
                        id="browser-claude-devtools-port"
                        value={displayedClaudePort}
                        onChange={(event) => setClaudePortDraft(event.target.value)}
                        inputMode="numeric"
                        className="max-w-[120px] rounded-lg border-border/70 bg-background/85"
                      />
                      <p
                        className={cn(
                          'text-xs text-muted-foreground',
                          claudePortInvalid && 'text-destructive'
                        )}
                      >
                        {claudePortInvalid
                          ? t('settingsPage.browserSection.claude.devtoolsPortInvalid')
                          : t('settingsPage.browserSection.claude.devtoolsPortHint')}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <Label className="text-sm font-semibold text-muted-foreground">
                        {t('settingsPage.browserSection.evalMode.label')}
                      </Label>
                      <Select
                        value={effectiveConfig.claude.evalMode}
                        onValueChange={(next) =>
                          setDraft((current) =>
                            updateClaudeDraft(current ?? effectiveConfig, {
                              evalMode: next as BrowserEvalMode,
                            })
                          )
                        }
                      >
                        <SelectTrigger className="rounded-lg border-border/70 bg-background/85">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {BROWSER_EVAL_MODE_OPTIONS.map((mode) => (
                            <SelectItem key={mode} value={mode}>
                              {getBrowserEvalModeLabel(t, mode)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        {t('settingsPage.browserSection.claude.evalModeHint')}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="group/launch relative overflow-hidden rounded-lg border border-border/60 bg-muted/20 p-5 transition-all hover:bg-muted/35">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <p className="text-[11px] font-bold text-primary/70">
                            {t('settingsPage.browserSection.claude.launchGuidance')}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {t('settingsPage.browserSection.claude.launchGuidanceHint')}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 rounded-full p-0 transition-transform active:scale-90"
                          onClick={copyLaunchCommand}
                          aria-label={t('health.copy')}
                          title={t('health.copy')}
                          disabled={!preferredLaunchCommand}
                        >
                          <Clipboard size={18} />
                        </Button>
                      </div>
                      <code className="mt-4 block break-all rounded-lg border border-border/50 bg-background/80 p-3 font-mono text-xs">
                        {preferredLaunchCommand}
                      </code>
                    </div>

                    {status.claude.overrideActive && (
                      <div className="flex items-center gap-3 rounded-lg border border-warning/10 bg-warning/[0.05] p-4 text-xs font-medium text-warning">
                        <AlertCircle size={18} />
                        {t('settingsPage.browserSection.claude.overrideMessage', {
                          source: status.claude.source,
                        })}
                      </div>
                    )}
                  </div>
                </div>

                <DiagnosticsSection
                  title={t('settingsPage.browserSection.technicalDetails')}
                  defaultOpen={status.claude.state !== 'ready'}
                >
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold text-muted-foreground">
                        {t('settingsPage.browserSection.claude.effectivePath')}
                      </p>
                      <div className="rounded-lg border border-border/50 bg-muted/25 p-3">
                        <p className="break-all font-mono text-xs">
                          {status.claude.effectiveUserDataDir}
                        </p>
                      </div>
                      <p className="text-[11px] font-medium text-muted-foreground">
                        <span className="font-bold">
                          {t('settingsPage.browserSection.claude.recommendedPath')}:
                        </span>{' '}
                        {status.claude.recommendedUserDataDir}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold text-muted-foreground">
                        {t('settingsPage.browserSection.claude.managedRuntime')}
                      </p>
                      <div className="rounded-lg border border-border/50 bg-muted/25 p-3">
                        <p className="font-semibold text-primary/80">
                          {status.claude.managedMcpServerName}
                        </p>
                        <p className="mt-1 break-all font-mono text-xs text-muted-foreground">
                          {status.claude.managedMcpServerPath}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold text-muted-foreground">
                        {t('settingsPage.browserSection.evalMode.label')}
                      </p>
                      <div className="rounded-lg border border-border/50 bg-muted/25 p-3">
                        <p className="font-mono text-[11px] font-semibold">
                          {getBrowserEvalModeLabel(t, status.claude.evalMode)}
                        </p>
                      </div>
                    </div>
                  </div>
                </DiagnosticsSection>
              </div>
            </DoubleBezelCard>
          </motion.div>

          {/* Codex Lane Card */}
          <motion.div>
            <DoubleBezelCard
              title={t('settingsPage.browserSection.codex.title')}
              description={t('settingsPage.browserSection.codex.description')}
              action={
                <div className="flex flex-wrap items-center gap-2 max-sm:w-full">
                  <div className="flex items-center gap-2 pr-2 max-sm:w-full max-sm:justify-between">
                    <Label
                      htmlFor="browser-codex-enabled"
                      className="cursor-pointer text-xs font-semibold leading-none"
                    >
                      {effectiveConfig.codex.enabled ? 'Enabled' : 'Disabled'}
                    </Label>
                    <Switch
                      id="browser-codex-enabled"
                      checked={effectiveConfig.codex.enabled}
                      onCheckedChange={(next) =>
                        setDraft((current) =>
                          updateCodexDraft(current ?? effectiveConfig, { enabled: next })
                        )
                      }
                    />
                  </div>
                  <Button onClick={saveCodexSettings} disabled={saving || !hasCodexChanges}>
                    {saving ? (
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 size={16} className="mr-2" />
                    )}
                    {t('settingsPage.browserSection.actions.saveCodex')}
                  </Button>
                </div>
              }
            >
              <div className="grid gap-5">
                <StatusStrip
                  state={status.codex.state}
                  title={status.codex.title}
                  detail={status.codex.detail}
                  nextStep={status.codex.nextStep}
                />

                <div className="max-w-md space-y-3">
                  <Label className="text-sm font-semibold text-muted-foreground">
                    {t('settingsPage.browserSection.evalMode.label')}
                  </Label>
                  <Select
                    value={effectiveConfig.codex.evalMode}
                    onValueChange={(next) =>
                      setDraft((current) =>
                        updateCodexDraft(current ?? effectiveConfig, {
                          evalMode: next as BrowserEvalMode,
                        })
                      )
                    }
                  >
                    <SelectTrigger className="rounded-lg border-border/70 bg-background/85">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BROWSER_EVAL_MODE_OPTIONS.map((mode) => (
                        <SelectItem key={mode} value={mode}>
                          {getBrowserEvalModeLabel(t, mode)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    {t('settingsPage.browserSection.codex.evalModeHint')}
                  </p>
                </div>

                <DiagnosticsSection
                  title={t('settingsPage.browserSection.technicalDetails')}
                  defaultOpen={status.codex.state === 'unsupported_build'}
                >
                  <div className="grid gap-6 sm:grid-cols-3">
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold text-muted-foreground">
                        {t('settingsPage.browserSection.codex.serverName')}
                      </p>
                      <div className="rounded-lg border border-border/50 bg-muted/25 p-3">
                        <p className="font-mono text-[11px] font-semibold">
                          {status.codex.serverName}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold text-muted-foreground">
                        {t('settingsPage.browserSection.codex.overrideSupport')}
                      </p>
                      <div className="flex items-center gap-2 rounded-lg border border-border/50 bg-muted/25 p-3 font-medium text-xs">
                        {status.codex.supportsConfigOverrides ? (
                          <CheckCircle2 className="text-success" size={16} />
                        ) : (
                          <XCircle className="text-destructive" size={16} />
                        )}
                        {status.codex.supportsConfigOverrides
                          ? t('settingsPage.browserSection.codex.overrideSupported')
                          : t('settingsPage.browserSection.codex.overrideUnsupported')}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold text-muted-foreground">
                        {t('settingsPage.browserSection.codex.binary')}
                      </p>
                      <div className="rounded-lg border border-border/50 bg-muted/25 p-3">
                        <p className="break-all font-mono text-xs">
                          {status.codex.binaryPath ??
                            t('settingsPage.browserSection.codex.notDetected')}
                        </p>
                        {status.codex.version && (
                          <div className="mt-2 inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary">
                            {status.codex.version}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold text-muted-foreground">
                        {t('settingsPage.browserSection.evalMode.label')}
                      </p>
                      <div className="rounded-lg border border-border/50 bg-muted/25 p-3">
                        <p className="font-mono text-[11px] font-semibold">
                          {getBrowserEvalModeLabel(t, status.codex.evalMode)}
                        </p>
                      </div>
                    </div>
                  </div>
                </DiagnosticsSection>
              </div>
            </DoubleBezelCard>
          </motion.div>
        </div>
      </ScrollArea>
    </div>
  );
}

function updateClaudeDraft(
  source: BrowserConfig,
  updates: Partial<BrowserConfig['claude']>
): BrowserConfig {
  return {
    ...source,
    claude: {
      ...source.claude,
      ...updates,
    },
  };
}

function updateCodexDraft(
  source: BrowserConfig,
  updates: Partial<BrowserConfig['codex']>
): BrowserConfig {
  return {
    ...source,
    codex: {
      ...source.codex,
      ...updates,
    },
  };
}
