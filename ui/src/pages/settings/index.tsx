/**
 * Settings Page
 * Main entry point with lazy-loaded sections and URL tab persistence
 */

import {
  lazy,
  Suspense,
  startTransition,
  useEffect,
  useState,
  Component,
  type ReactNode,
  type ComponentType,
} from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useMediaQuery } from '@/hooks/use-media-query';
import { RefreshCw, FileCode, Copy, Check, AlertCircle } from 'lucide-react';
import { SettingsProvider } from './context';
import { useRawConfig } from './hooks';
import { SETTINGS_TABS, resolveSettingsTab } from './settings-tabs';
import { SETTINGS_NARROW_QUERY, TabNavigation } from './components/tab-navigation';
import { SectionSkeleton } from './components/section-skeleton';
import type { SettingsTab } from './types';
import { useTranslation } from 'react-i18next';
import i18n from '@/lib/i18n';

const CodeEditor = lazy(() =>
  import('@/components/shared/code-editor').then((m) => ({ default: m.CodeEditor }))
);

/**
 * Retry wrapper for dynamic imports with exponential backoff
 * Handles temporary network failures gracefully
 */
function retryImport<T extends ComponentType<unknown>>(
  importFn: () => Promise<{ default: T }>,
  retries = 3,
  delay = 1000
): Promise<{ default: T }> {
  return importFn().catch((error: Error) => {
    if (retries <= 0) throw error;
    return new Promise((resolve) => setTimeout(resolve, delay)).then(() =>
      retryImport(importFn, retries - 1, delay * 2)
    );
  });
}

/** Lazy load with automatic retry on failure */
function lazyWithRetry<T extends ComponentType<unknown>>(importFn: () => Promise<{ default: T }>) {
  return lazy(() => retryImport(importFn));
}

// Lazy-loaded sections with retry capability
const WebSearchSection = lazyWithRetry(() => import('./sections/websearch'));
const BrowserSection = lazyWithRetry(() => import('./sections/browser'));
const ImageAnalysisSection = lazyWithRetry(() => import('./sections/image-analysis'));
const ChannelsSection = lazyWithRetry(() => import('./sections/channels'));
const GlobalEnvSection = lazyWithRetry(() => import('./sections/globalenv-section'));
const ThinkingSection = lazyWithRetry(() => import('./sections/thinking'));
const ProxySection = lazyWithRetry(() => import('./sections/proxy'));
const AuthSection = lazyWithRetry(() => import('./sections/auth-section'));
const BackupsSection = lazyWithRetry(() => import('./sections/backups-section'));

// Error Boundary for lazy-loaded sections
class SectionErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex-1 flex items-center justify-center text-muted-foreground">
          <div className="text-center p-6 max-w-md">
            <AlertCircle className="w-12 h-12 mx-auto mb-4 text-destructive" />
            <p className="font-medium text-foreground mb-2">
              {i18n.t('settings.sectionLoadFailed')}
            </p>
            <p className="text-sm mb-4">
              {this.state.error?.message || i18n.t('settings.unknownError')}
            </p>
            <Button
              variant="outline"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              {i18n.t('settings.reloadPage')}
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const SECTIONS: Record<SettingsTab, ComponentType> = {
  browser: BrowserSection,
  websearch: WebSearchSection,
  image: ImageAnalysisSection,
  channels: ChannelsSection,
  globalenv: GlobalEnvSection,
  thinking: ThinkingSection,
  proxy: ProxySection,
  auth: AuthSection,
  backups: BackupsSection,
};

const CONFIG_FILE_OPEN_KEY = 'ccs-settings:config-file-open';

function readConfigFileOpen(): boolean {
  try {
    return localStorage.getItem(CONFIG_FILE_OPEN_KEY) === 'true';
  } catch {
    return false;
  }
}

function ConfigFilePanel() {
  const { t } = useTranslation();
  const { rawConfig, loading, copied, fetchRawConfig, copyToClipboard } = useRawConfig();

  useEffect(() => {
    fetchRawConfig();
  }, [fetchRawConfig]);

  const loadingMessage = (
    <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
      <RefreshCw className="mr-2 size-4 animate-spin" />
      {t('settings.loading')}
    </div>
  );

  return (
    <section aria-label="config.yaml" className="flex h-full min-h-0 flex-col bg-card">
      <div className="flex items-center justify-between gap-3 border-b px-4 py-2">
        <code className="truncate text-xs text-muted-foreground">~/.ccs/config.yaml</code>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={copyToClipboard} disabled={!rawConfig}>
            {copied ? <Check /> : <Copy />}
            {copied ? t('settings.copied') : t('settings.copy')}
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={fetchRawConfig}
            disabled={loading}
            aria-label={t('settings.refreshConfigFile')}
            title={t('settings.refreshConfigFile')}
          >
            <RefreshCw className={loading ? 'animate-spin' : undefined} />
          </Button>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        {rawConfig ? (
          <Suspense fallback={loadingMessage}>
            <CodeEditor
              value={rawConfig}
              onChange={() => {}}
              language="yaml"
              readonly
              minHeight="auto"
              className="min-h-full"
            />
          </Suspense>
        ) : loading ? (
          loadingMessage
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-sm text-muted-foreground">
            <p>{t('settings.configFileNotFound')}</p>
            <code className="rounded bg-muted px-2 py-1 text-foreground">ccs migrate</code>
          </div>
        )}
      </div>
    </section>
  );
}

function SettingsPageInner() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = resolveSettingsTab(searchParams.get('tab'));
  const [configOpen, setConfigOpen] = useState(readConfigFileOpen);
  const [configSheetOpen, setConfigSheetOpen] = useState(false);
  const isNarrow = useMediaQuery(SETTINGS_NARROW_QUERY);
  const showConfigPanel = configOpen && !isNarrow;
  const ActiveSection = SECTIONS[activeTab];

  const handleTabChange = (tab: SettingsTab) => {
    startTransition(() => setSearchParams({ tab }, { replace: true }));
  };

  const toggleConfig = () => {
    const next = !configOpen;
    setConfigOpen(next);
    try {
      localStorage.setItem(CONFIG_FILE_OPEN_KEY, String(next));
    } catch {
      // The panel still toggles for this visit when storage is unavailable.
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col lg:flex-row">
      <TabNavigation
        activeTab={activeTab}
        onTabChange={handleTabChange}
        narrowAction={
          <Button
            variant="outline"
            size="icon"
            onClick={() => setConfigSheetOpen(true)}
            aria-label={t('settings.showConfigFile')}
            title={t('settings.showConfigFile')}
          >
            <FileCode />
          </Button>
        }
      />
      <Sheet open={configSheetOpen && isNarrow} onOpenChange={setConfigSheetOpen}>
        <SheetContent side="bottom" className="h-[88dvh] gap-0 p-0" aria-describedby={undefined}>
          <SheetHeader className="border-b px-4 py-3">
            <SheetTitle className="text-base">config.yaml</SheetTitle>
          </SheetHeader>
          <div className="min-h-0 flex-1">
            <ConfigFilePanel />
          </div>
        </SheetContent>
      </Sheet>
      <PanelGroup direction="horizontal" className="min-h-0 min-w-0 flex-1">
        <Panel
          id="settings-section"
          order={1}
          minSize={40}
          defaultSize={showConfigPanel ? 58 : 100}
        >
          <div className="relative flex h-full flex-col">
            <div className="flex items-center justify-between gap-3 border-b bg-card px-4 py-2 max-lg:hidden sm:px-5">
              <h2 className="text-sm font-semibold">
                {t(SETTINGS_TABS.find((tab) => tab.value === activeTab)?.labelKey ?? '')}
              </h2>
              <Button variant="ghost" size="sm" onClick={toggleConfig} aria-expanded={configOpen}>
                <FileCode />
                {configOpen ? t('settings.hideConfigFile') : t('settings.showConfigFile')}
              </Button>
            </div>
            <SectionErrorBoundary key={activeTab}>
              <Suspense fallback={<SectionSkeleton />}>
                <div className="flex min-h-0 w-full flex-1 flex-col">
                  <ActiveSection />
                </div>
              </Suspense>
            </SectionErrorBoundary>
          </div>
        </Panel>
        {showConfigPanel && (
          <>
            <PanelResizeHandle className="w-px bg-border outline-none transition-colors hover:bg-accent focus-visible:bg-accent data-[resize-handle-active]:bg-accent" />
            <Panel id="settings-config-file" order={2} defaultSize={42} minSize={25}>
              <ConfigFilePanel />
            </Panel>
          </>
        )}
      </PanelGroup>
    </div>
  );
}

// Main export with context provider
export function SettingsPage() {
  return (
    <SettingsProvider>
      <SettingsPageInner />
    </SettingsProvider>
  );
}
