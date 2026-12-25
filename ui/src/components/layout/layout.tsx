import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SidebarProvider } from '@/components/ui/sidebar';
import { readStoredSidebarOpen } from '@/hooks/use-sidebar';
import { AppSidebar } from './app-sidebar';
import { ErrorBoundary } from '@/components/shared/error-boundary';
import { LocalhostDisclaimer } from '@/components/shared/localhost-disclaimer';
import { WebSocketProvider } from '@/providers/websocket-provider';
import { Skeleton } from '@/components/ui/skeleton';
import { ProjectSelectionDialog } from '@/components/shared/project-selection-dialog';
import { DeviceCodeDialog } from '@/components/shared/device-code-dialog';
import { Topbar } from './topbar';
import { useProjectSelection } from '@/hooks/use-project-selection';
import { useDeviceCode } from '@/hooks/use-device-code';
import { storeLastRoute } from '@/lib/last-route';

function PageLoader() {
  return (
    <div className="p-6 space-y-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

function LayoutShell() {
  const location = useLocation();
  const { t } = useTranslation();
  const { isOpen, prompt, onSelect, onClose } = useProjectSelection();
  const deviceCode = useDeviceCode();

  useEffect(() => {
    storeLastRoute(location.pathname, location.search, location.hash);
  }, [location.pathname, location.search, location.hash]);

  return (
    <SidebarProvider
      defaultOpen={readStoredSidebarOpen()}
      className="pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pt-[env(safe-area-inset-top)]"
    >
      <AppSidebar />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground"
        >
          {t('shell.skipToContent')}
        </a>
        <Topbar />
        {/* Full-height pages keep a workable height on short screens and the page scrolls instead. */}
        <main
          id="main-content"
          tabIndex={-1}
          className="min-h-0 flex-1 overflow-auto outline-none short:*:min-h-[30rem]"
        >
          <ErrorBoundary key={location.pathname}>
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
        <LocalhostDisclaimer />
      </div>

      {/* Global project selection dialog for OAuth flows */}
      {prompt && (
        <ProjectSelectionDialog
          open={isOpen}
          onClose={onClose}
          sessionId={prompt.sessionId}
          provider={prompt.provider}
          projects={prompt.projects}
          defaultProjectId={prompt.defaultProjectId}
          supportsAll={prompt.supportsAll}
          onSelect={onSelect}
        />
      )}

      {/* Global device code dialog for Device Code OAuth flows (GitHub Copilot, Qwen) */}
      {deviceCode.prompt && (
        <DeviceCodeDialog
          open={deviceCode.isOpen}
          onClose={deviceCode.onClose}
          sessionId={deviceCode.prompt.sessionId}
          provider={deviceCode.prompt.provider}
          userCode={deviceCode.prompt.userCode}
          verificationUrl={deviceCode.prompt.verificationUrl}
          expiresAt={deviceCode.prompt.expiresAt}
        />
      )}
    </SidebarProvider>
  );
}

export function Layout() {
  return (
    <WebSocketProvider>
      <LayoutShell />
    </WebSocketProvider>
  );
}
