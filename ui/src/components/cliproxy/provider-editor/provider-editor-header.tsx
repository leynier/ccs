/**
 * Provider Editor Header
 * Header bar with provider info, refresh and save buttons
 */

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Save, Loader2, RefreshCw, Globe, Network } from 'lucide-react';
import { ProviderLogo } from '../provider-logo';
import type { SettingsResponse } from './types';
import { useTranslation } from 'react-i18next';

interface ProviderEditorHeaderProps {
  provider: string;
  displayName: string;
  logoProvider?: string;
  data?: SettingsResponse;
  isLoading: boolean;
  hasChanges: boolean;
  isRawJsonValid: boolean;
  isSaving: boolean;
  isRemoteMode?: boolean;
  port?: number;
  onRefetch: () => void;
  onSave: () => void;
}

function formatSettingsPathBadgeLabel(pathValue: string): string {
  const normalized = pathValue.replace(/\\/g, '/');
  const cliproxySegment = '/cliproxy/providers/';
  const cliproxyIndex = normalized.lastIndexOf(cliproxySegment);
  if (cliproxyIndex !== -1) {
    return normalized.slice(cliproxyIndex + 1);
  }

  return normalized.replace(/^.*\//, '');
}

export function ProviderEditorHeader({
  displayName,
  logoProvider,
  provider,
  data,
  isLoading,
  hasChanges,
  isRawJsonValid,
  isSaving,
  isRemoteMode,
  port,
  onRefetch,
  onSave,
}: ProviderEditorHeaderProps) {
  const { t } = useTranslation();
  return (
    <div className="flex shrink-0 items-center justify-between gap-3 border-b bg-card px-4 py-3 sm:px-5">
      <div className="flex min-w-0 items-center gap-3">
        <ProviderLogo provider={logoProvider || provider} size="lg" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h2 className="text-base font-semibold">{displayName}</h2>
            {isRemoteMode && (
              <Badge variant="secondary" className="text-xs gap-1 bg-muted text-muted-foreground">
                <Globe className="w-3 h-3" />
                {t('providerEditor.remote')}
              </Badge>
            )}
            {port && (
              <Badge variant="outline" className="text-xs gap-1 font-mono">
                <Network className="w-3 h-3" />:{port}
              </Badge>
            )}
            {!isRemoteMode && data?.path && (
              <Badge variant="outline" className="text-xs max-sm:hidden">
                {formatSettingsPathBadgeLabel(data.path)}
              </Badge>
            )}
          </div>
          {isRemoteMode ? (
            <p className="text-xs text-muted-foreground mt-0.5">
              {t('providerEditor.remoteRouted')}
            </p>
          ) : (
            data && (
              <p className="mt-0.5 text-xs text-muted-foreground max-sm:hidden">
                {t('providerEditor.lastModified')}: {new Date(data.mtime).toLocaleString()}
              </p>
            )
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onRefetch}
          disabled={isLoading}
          aria-label={t('providerEditor.reload')}
          title={t('providerEditor.reload')}
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </Button>
        <Button size="sm" onClick={onSave} disabled={isSaving || !hasChanges || !isRawJsonValid}>
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {t('providerEditor.saving')}
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              {t('providerEditor.save')}
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
