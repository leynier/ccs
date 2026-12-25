import { lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/query-client';
import '@/lib/i18n';
import { ThemeProvider } from '@/components/layout/theme-provider';
import { AppToaster } from '@/components/layout/app-toaster';
import { PrivacyProvider } from '@/contexts/privacy-context';
import { AuthProvider } from '@/contexts/auth-context';
import { RequireAuth } from '@/components/auth/require-auth';
import { Layout } from '@/components/layout/layout';
import { ErrorBoundary } from '@/components/shared/error-boundary';
import { MotionConfig } from 'framer-motion';
import { NotFoundPage } from '@/pages/not-found';

// Eager load: HomePage (initial route) + LoginPage (auth flow)
import { HomePage } from '@/pages/home';
import { LoginPage } from '@/pages/login';

// Lazy load: heavy pages with charts or complex dependencies
const AnalyticsPage = lazy(() =>
  import('@/pages/analytics').then((m) => ({ default: m.AnalyticsPage }))
);
const ApiPage = lazy(() => import('@/pages/api').then((m) => ({ default: m.ApiPage })));
const CliproxyPage = lazy(() =>
  import('@/pages/cliproxy').then((m) => ({ default: m.CliproxyPage }))
);
const CliproxyAiProvidersPage = lazy(() =>
  import('@/pages/cliproxy-ai-providers').then((m) => ({ default: m.CliproxyAiProvidersPage }))
);
const CliproxyControlPanelPage = lazy(() =>
  import('@/pages/cliproxy-control-panel').then((m) => ({ default: m.CliproxyControlPanelPage }))
);
const CopilotPage = lazy(() => import('@/pages/copilot').then((m) => ({ default: m.CopilotPage })));
const CursorPage = lazy(() => import('@/pages/cursor').then((m) => ({ default: m.CursorPage })));
const ClaudeExtensionPage = lazy(() =>
  import('@/pages/claude-extension').then((m) => ({ default: m.ClaudeExtensionPage }))
);
const CodexPage = lazy(() => import('@/pages/codex').then((m) => ({ default: m.CodexPage })));
const DroidPage = lazy(() => import('@/pages/droid').then((m) => ({ default: m.DroidPage })));
const LogsPage = lazy(() => import('@/pages/logs').then((m) => ({ default: m.LogsPage })));
const AccountsPage = lazy(() =>
  import('@/pages/accounts').then((m) => ({ default: m.AccountsPage }))
);
const SettingsPage = lazy(() =>
  import('@/pages/settings').then((m) => ({ default: m.SettingsPage }))
);
const HealthPage = lazy(() => import('@/pages/health').then((m) => ({ default: m.HealthPage })));
const SharedPage = lazy(() => import('@/pages/shared').then((m) => ({ default: m.SharedPage })));
const UpdatesPage = lazy(() => import('@/pages/updates').then((m) => ({ default: m.UpdatesPage })));

// Dev-only: design system styleguide
const StyleguidePage = import.meta.env.DEV
  ? lazy(() => import('@/pages/_styleguide').then((m) => ({ default: m.StyleguidePage })))
  : null;

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
        <MotionConfig reducedMotion="user">
          <ErrorBoundary>
            <PrivacyProvider>
              <AuthProvider>
                <BrowserRouter>
                  <Routes>
                    {/* Public route: Login page */}
                    <Route path="/login" element={<LoginPage />} />

                    {/* Protected routes: wrapped with RequireAuth */}
                    <Route element={<RequireAuth />}>
                      <Route element={<Layout />}>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/analytics" element={<AnalyticsPage />} />
                        <Route path="/updates" element={<UpdatesPage />} />
                        <Route path="/providers" element={<ApiPage />} />
                        <Route path="/cliproxy" element={<CliproxyPage />} />
                        <Route
                          path="/cliproxy/ai-providers"
                          element={<CliproxyAiProvidersPage />}
                        />
                        <Route
                          path="/cliproxy/control-panel"
                          element={<CliproxyControlPanelPage />}
                        />
                        <Route path="/copilot" element={<CopilotPage />} />
                        <Route
                          path="/cursor"
                          element={<Navigate to="/cliproxy?provider=cursor" replace />}
                        />
                        <Route path="/legacy/cursor" element={<CursorPage />} />
                        <Route path="/claude-extension" element={<ClaudeExtensionPage />} />
                        <Route path="/codex" element={<CodexPage />} />
                        <Route path="/droid" element={<DroidPage />} />
                        <Route path="/accounts" element={<AccountsPage />} />
                        <Route path="/settings" element={<SettingsPage />} />
                        <Route path="/health" element={<HealthPage />} />
                        <Route path="/logs" element={<LogsPage />} />
                        <Route path="/shared" element={<SharedPage />} />
                        {StyleguidePage && (
                          <Route path="/_styleguide" element={<StyleguidePage />} />
                        )}
                        <Route path="*" element={<NotFoundPage />} />
                      </Route>
                    </Route>
                  </Routes>
                  <AppToaster />
                </BrowserRouter>
              </AuthProvider>
            </PrivacyProvider>
          </ErrorBoundary>
        </MotionConfig>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
