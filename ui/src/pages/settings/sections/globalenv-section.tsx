/**
 * GlobalEnv Section
 * Settings section for global environment variables
 */

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { RefreshCw, CheckCircle2, AlertCircle, Plus, Trash2 } from 'lucide-react';
import { useGlobalEnvConfig, useRawConfig } from '../hooks';
import { useTranslation } from 'react-i18next';

export default function GlobalEnvSection() {
  const { t } = useTranslation();
  const {
    config,
    loading,
    saving,
    error,
    success,
    newEnvKey,
    setNewEnvKey,
    newEnvValue,
    setNewEnvValue,
    fetchConfig,
    saveConfig,
    addEnvVar,
    removeEnvVar,
  } = useGlobalEnvConfig();

  const { fetchRawConfig } = useRawConfig();

  // Load data on mount
  useEffect(() => {
    fetchConfig();
    fetchRawConfig();
  }, [fetchConfig, fetchRawConfig]);

  const toggleGlobalEnv = () => {
    saveConfig({ enabled: !config?.enabled });
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <RefreshCw className="w-5 h-5 animate-spin" />
          <span>{t('settings.loading')}</span>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Toast-style alerts */}
      <div
        className={`absolute left-5 right-5 top-14 z-10 transition-all duration-200 ease-out ${
          error || success
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 -translate-y-2 pointer-events-none'
        }`}
      >
        {error && (
          <Alert variant="destructive" className="py-2 shadow-lg">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {success && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-md border border-success/35 bg-success/10 text-success shadow-lg">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span className="text-sm font-medium">{t('settings.saved')}</span>
          </div>
        )}
      </div>

      {/* Scrollable Content */}
      <ScrollArea className="min-h-0 flex-1">
        <div className="max-w-4xl space-y-6 p-4 sm:p-5">
          <p className="text-sm text-muted-foreground">{t('settingsGlobalEnv.description')}</p>

          {/* Enable/Disable Toggle */}
          <div className="flex items-center justify-between gap-4 rounded-lg bg-muted/50 p-4">
            <div>
              <p className="font-medium">
                {config?.enabled ? t('settingsGlobalEnv.enabled') : t('settingsGlobalEnv.disabled')}
              </p>
              <p className="text-sm text-muted-foreground">
                {config?.enabled
                  ? t('settingsGlobalEnv.enabledDesc')
                  : t('settingsGlobalEnv.disabledDesc')}
              </p>
            </div>
            <Switch
              aria-label={t('settingsGlobalEnv.envVars')}
              checked={config?.enabled ?? true}
              onCheckedChange={toggleGlobalEnv}
            />
          </div>

          {/* Current Environment Variables */}
          <div className="space-y-3">
            <h3 className="text-base font-medium">{t('settingsGlobalEnv.envVars')}</h3>

            {config?.env && Object.keys(config.env).length > 0 ? (
              <div className="space-y-2">
                {Object.entries(config.env).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex items-center gap-2 p-3 rounded-lg border bg-background"
                  >
                    <div className="min-w-0 flex-1 font-mono text-sm sm:flex sm:items-center sm:gap-2">
                      <code className="block min-w-0 wrap-anywhere sm:flex-1">{key}</code>
                      <span aria-hidden className="text-muted-foreground max-sm:hidden">
                        =
                      </span>
                      <code className="mt-1 block min-w-0 text-muted-foreground wrap-anywhere sm:mt-0 sm:max-w-1/2 sm:rounded sm:bg-muted sm:px-2 sm:py-1 sm:text-foreground">
                        {value}
                      </code>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={t('settings.removeItem', { name: key })}
                      onClick={() => removeEnvVar(key)}
                      disabled={saving}
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-lg border border-dashed text-center text-muted-foreground">
                <p>{t('settingsGlobalEnv.noneConfigured')}</p>
              </div>
            )}

            {/* Add New Variable */}
            <div className="p-4 rounded-lg border bg-muted/30">
              <h4 className="text-sm font-medium mb-3">{t('settingsGlobalEnv.addNew')}</h4>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  aria-label={t('settingsGlobalEnv.keyName')}
                  value={newEnvKey}
                  onChange={(e) => setNewEnvKey(e.target.value.toUpperCase())}
                  placeholder={t('settingsGlobalEnv.keyName')}
                  className="h-9 font-mono text-sm sm:flex-1"
                  disabled={saving}
                />
                <span aria-hidden className="flex items-center text-muted-foreground max-sm:hidden">
                  =
                </span>
                <Input
                  aria-label={t('settingsGlobalEnv.value')}
                  value={newEnvValue}
                  onChange={(e) => setNewEnvValue(e.target.value)}
                  placeholder={t('settingsGlobalEnv.value')}
                  className="h-9 font-mono text-sm sm:flex-1"
                  disabled={saving}
                />
                <Button
                  size="sm"
                  onClick={addEnvVar}
                  disabled={saving || !newEnvKey.trim()}
                  className="h-9"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  {t('settingsGlobalEnv.add')}
                </Button>
              </div>
            </div>

            {/* Common Variables Quick Add */}
            <div className="p-4 rounded-lg border bg-muted/30">
              <h4 className="text-sm font-medium mb-3">{t('settingsGlobalEnv.quickAdd')}</h4>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'DISABLE_BUG_COMMAND', value: '1' },
                  { key: 'DISABLE_ERROR_REPORTING', value: '1' },
                  { key: 'DISABLE_TELEMETRY', value: '1' },
                ].map(
                  ({ key, value }) =>
                    !config?.env?.[key] && (
                      <Button
                        key={key}
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setNewEnvKey(key);
                          setNewEnvValue(value);
                        }}
                        className="text-xs font-mono"
                      >
                        + {key}
                      </Button>
                    )
                )}
                {config?.env &&
                  ['DISABLE_BUG_COMMAND', 'DISABLE_ERROR_REPORTING', 'DISABLE_TELEMETRY'].every(
                    (k) => config.env[k]
                  ) && (
                    <span className="text-sm text-muted-foreground">
                      {t('settingsGlobalEnv.allConfigured')}
                    </span>
                  )}
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="flex shrink-0 justify-end gap-2 border-t bg-card px-4 py-2 sm:px-5">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            fetchConfig();
            fetchRawConfig();
          }}
          disabled={loading || saving}
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          {t('settings.refresh')}
        </Button>
      </div>
    </>
  );
}
