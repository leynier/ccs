/**
 * Login Page - Dashboard authentication form
 */

import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CopyButton } from '@/components/ui/copy-button';
import { useTheme } from '@/hooks/use-theme';
import { cn } from '@/lib/utils';
import { AlertCircle, Eye, EyeOff, Loader2, Moon, Sun } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useTranslation } from 'react-i18next';

export function LoginPage() {
  const { t } = useTranslation();
  const { isDark, setTheme } = useTheme();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { login, authRequired, isAuthenticated, loading, accessMode, authEnabled } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isSetupState = accessMode === 'setup';
  const heroDescription = isSetupState
    ? authEnabled
      ? t('auth.incompleteSetupDescription')
      : t('auth.remoteSetupDescription')
    : t('auth.loginDescription');

  // Get redirect destination (default to home)
  const target = (location.state as { from?: { pathname: string; search?: string } })?.from;
  const from = target ? `${target.pathname}${target.search ?? ''}` : '/';

  // Redirect if already authenticated or auth not required (via useEffect to avoid render side effects)
  useEffect(() => {
    if (loading) {
      return;
    }
    if (isAuthenticated || !authRequired) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, authRequired, loading, navigate, from]);

  // Show nothing while redirecting
  if (loading) {
    return (
      <div
        role="status"
        className="flex min-h-[100dvh] items-center justify-center gap-3 px-4 text-sm text-muted-foreground"
      >
        <Loader2 className="size-4 animate-spin" />
        {t('auth.loading')}
      </div>
    );
  }

  if (isAuthenticated || !authRequired) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await login(username, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : t('auth.loginFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-[100dvh] flex-col bg-background px-4 py-6">
      <div className="mx-auto flex w-full max-w-5xl justify-end">
        <div className="flex gap-1 rounded-lg bg-muted p-1">
          {(
            [
              { value: 'light', label: t('auth.lightMode'), icon: Sun, active: !isDark },
              { value: 'dark', label: t('auth.darkMode'), icon: Moon, active: isDark },
            ] as const
          ).map(({ value, label, icon: Icon, active }) => (
            <Button
              key={value}
              type="button"
              variant="ghost"
              size="sm"
              className={cn('h-7 px-2.5 text-xs', active && 'bg-card shadow-sm hover:bg-card')}
              aria-pressed={active}
              onClick={() => setTheme(value)}
            >
              <Icon className="size-3.5" />
              {label}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center py-8">
        <div className={cn('w-full space-y-6', isSetupState ? 'max-w-xl' : 'max-w-sm')}>
          <div className="space-y-3">
            <img src="/logo/ccs-logo-256.png" alt="" className="size-12" />
            <div className="space-y-1.5">
              <h1 className="text-2xl font-semibold">
                {isSetupState ? t('auth.remoteSetupTitle') : t('auth.dashboardTitle')}
              </h1>
              <p className="text-sm text-muted-foreground">{heroDescription}</p>
            </div>
          </div>

          {isSetupState ? (
            <ol className="divide-y rounded-lg border bg-card">
              <li className="space-y-2 p-4">
                <h2 className="text-sm font-semibold">{t('auth.hostStepTitle')}</h2>
                <p className="text-sm text-muted-foreground">{t('auth.hostStepDescription')}</p>
                <SetupCommand command="ccs config auth setup" />
                <p className="text-sm text-muted-foreground">{t('auth.dockerStepDescription')}</p>
                <SetupCommand command="docker exec -it ccs-cliproxy ccs config auth setup" />
              </li>
              <li className="space-y-1 p-4">
                <h2 className="text-sm font-semibold">{t('auth.localStepTitle')}</h2>
                <p className="text-sm text-muted-foreground">{t('auth.localStepDescription')}</p>
              </li>
            </ol>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border bg-card p-5">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="size-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="username">{t('auth.username')}</Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  autoFocus
                  className="h-10"
                  disabled={submitting}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">{t('auth.password')}</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    className="h-10 pr-11"
                    disabled={submitting}
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="absolute right-1 top-1 text-muted-foreground"
                    aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((value) => !value)}
                    disabled={submitting}
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </Button>
                </div>
              </div>

              <Button type="submit" className="h-10 w-full" disabled={submitting}>
                {submitting && <Loader2 className="animate-spin" />}
                {submitting ? t('auth.signingIn') : t('auth.signIn')}
              </Button>
            </form>
          )}

          {!isSetupState && (
            <details className="text-sm text-muted-foreground">
              <summary className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {t('auth.noDefaultCredentials')}
              </summary>
              <p className="mt-2">{t('auth.credentialsHint')}</p>
            </details>
          )}
        </div>
      </div>
    </main>
  );
}

function SetupCommand({ command }: { command: string }) {
  return (
    <div className="flex items-center gap-1 rounded-md bg-muted py-0.5 pl-3 pr-0.5">
      <code className="min-w-0 flex-1 break-all text-xs">{command}</code>
      <CopyButton value={command} variant="ghost" className="size-8" />
    </div>
  );
}
