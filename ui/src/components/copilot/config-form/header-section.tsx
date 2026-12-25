/**
 * Header Section
 * Top header with title, badge, last modified, and action buttons
 */

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Save, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface RawSettings {
  path: string;
  exists: boolean;
  mtime: number;
  settings?: Record<string, unknown>;
}

interface HeaderSectionProps {
  rawSettings: RawSettings | undefined;
  rawSettingsLoading: boolean;
  isUpdating: boolean;
  isSavingRawSettings: boolean;
  hasChanges: boolean;
  isRawJsonValid: boolean;
  onRefresh: () => void;
  onSave: () => void;
}

export function HeaderSection({
  rawSettings,
  rawSettingsLoading,
  isUpdating,
  isSavingRawSettings,
  hasChanges,
  isRawJsonValid,
  onRefresh,
  onSave,
}: HeaderSectionProps) {
  const { t } = useTranslation();

  return (
    <div className="flex shrink-0 items-center justify-between gap-3 border-b bg-card px-4 py-3 sm:px-5">
      <div className="min-w-0">
        <div>
          <div className="flex min-w-0 items-center gap-2">
            <h2 className="truncate text-base font-semibold">
              {t('copilotConfigForm.copilotConfiguration')}
            </h2>
            {rawSettings && (
              <Badge variant="outline" className="text-xs max-sm:hidden">
                copilot.settings.json
              </Badge>
            )}
          </div>
          {rawSettings && (
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {/* TODO i18n: missing key copilotConfigForm.lastModified */}
              Last modified: {/* TODO i18n: missing key copilotConfigForm.neverSaved */}
              {rawSettings.exists ? new Date(rawSettings.mtime).toLocaleString() : 'Never saved'}
            </p>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onRefresh}
          disabled={rawSettingsLoading}
          aria-label={t('providerEditor.reload')}
          title={t('providerEditor.reload')}
        >
          <RefreshCw className={`w-4 h-4 ${rawSettingsLoading ? 'animate-spin' : ''}`} />
        </Button>
        <Button
          size="sm"
          onClick={onSave}
          disabled={isUpdating || isSavingRawSettings || !hasChanges || !isRawJsonValid}
        >
          {isUpdating || isSavingRawSettings ? (
            <>
              <Loader2 className="w-4 h-4 mr-1 animate-spin" />
              {/* TODO i18n: missing key copilotConfigForm.saving */}
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-1" />
              {/* TODO i18n: missing key copilotConfigForm.save */}
              Save
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
