/**
 * Profile Editor Header Section
 * Top header with profile name, badge, last modified, and action buttons
 */

import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Save, Loader2, Trash2, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { OpenRouterBadge } from '@/components/profiles/openrouter-badge';
import { isOpenRouterProfile } from './utils';
import type { Settings } from './types';
import type { CliTarget } from '@/lib/api-client';

interface HeaderSectionProps {
  profileName: string;
  target: CliTarget;
  data: { path?: string; mtime: number } | undefined;
  settings?: Settings;
  isLoading: boolean;
  isSaving: boolean;
  isTargetSaving: boolean;
  hasChanges: boolean;
  isRawJsonValid: boolean;
  onTargetChange: (target: CliTarget) => void;
  onRefresh: () => void;
  onDelete?: () => void;
  /** Extra icon actions shown before reload and delete. */
  actions?: ReactNode;
  onSave: () => void;
}

export function HeaderSection({
  profileName,
  target,
  data,
  settings,
  isLoading,
  isSaving,
  isTargetSaving,
  hasChanges,
  isRawJsonValid,
  onTargetChange,
  onRefresh,
  onDelete,
  actions,
  onSave,
}: HeaderSectionProps) {
  const { t } = useTranslation();
  const isMutating = isSaving || isTargetSaving;
  const disableHeaderActions = isLoading || isMutating;

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b bg-card px-4 py-3 sm:px-5">
      <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="truncate text-base font-semibold">{profileName}</h2>
          {data?.path && (
            <Badge variant="outline" className="text-xs max-sm:hidden">
              {data.path.replace(/^.*[\\/]/, '')}
            </Badge>
          )}
          {isOpenRouterProfile(settings) && <OpenRouterBadge className="ml-1" />}
        </div>
        {data && (
          <p className="mt-0.5 text-xs text-muted-foreground max-sm:hidden">
            {t('profileEditor.lastModified')}: {new Date(data.mtime).toLocaleString()}
          </p>
        )}
        <div className="mt-2 flex items-center gap-2">
          <span className="text-xs text-muted-foreground">{t('profileEditor.defaultTarget')}:</span>
          <Select
            value={target}
            onValueChange={(value) => {
              if (disableHeaderActions) return;
              onTargetChange(value as CliTarget);
            }}
            disabled={disableHeaderActions}
          >
            <SelectTrigger className="h-8 w-[170px] text-xs" disabled={disableHeaderActions}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="claude">{t('profileEditor.targetClaude')}</SelectItem>
              <SelectItem value="droid">{t('profileEditor.targetDroid')}</SelectItem>
              <SelectItem value="codex">{t('profileEditor.targetCodex')}</SelectItem>
            </SelectContent>
          </Select>
          {isTargetSaving && <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />}
        </div>
      </div>
      <div className="flex items-center gap-1">
        {actions}
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onRefresh}
          disabled={disableHeaderActions}
          aria-label={t('profileEditor.reload')}
          title={t('profileEditor.reload')}
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </Button>
        {onDelete && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onDelete}
            disabled={isMutating}
            aria-label={t('profileEditor.delete')}
            title={t('profileEditor.delete')}
          >
            <Trash2 className="w-4 h-4 text-destructive" />
          </Button>
        )}
        <Button size="sm" onClick={onSave} disabled={isMutating || !hasChanges || !isRawJsonValid}>
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {t('profileEditor.saving')}
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              {t('settingsAuth.save')}
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
