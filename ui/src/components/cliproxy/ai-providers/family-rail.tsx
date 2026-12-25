import { useTranslation } from 'react-i18next';
import { ProviderLogo } from '@/components/cliproxy/provider-logo';
import { getAiProviderFamilyVisual } from '@/lib/provider-config';
import { cn } from '@/lib/utils';
import type {
  AiProviderFamilyId,
  AiProviderFamilyState,
} from '../../../../../src/cliproxy/ai-providers';

interface FamilyRailProps {
  families: AiProviderFamilyState[];
  selectedFamily: AiProviderFamilyId;
  onSelect: (family: AiProviderFamilyId) => void;
}

function getStatus(status: AiProviderFamilyState['status']) {
  if (status === 'ready') return { labelKey: 'aiProvidersPage.ready', dot: 'bg-success' };
  if (status === 'partial')
    return { labelKey: 'aiProvidersPage.needsAttention', dot: 'bg-warning' };
  return { labelKey: 'aiProvidersPage.notConfigured', dot: null };
}

export function FamilyRail({ families, selectedFamily, onSelect }: FamilyRailProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-0.5">
      {families.map((family) => {
        const isSelected = family.id === selectedFamily;
        const status = getStatus(family.status);

        return (
          <button
            key={family.id}
            type="button"
            aria-current={isSelected ? 'true' : undefined}
            onClick={() => onSelect(family.id)}
            className={cn(
              'flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 pointer-coarse:min-h-11 text-left text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
              isSelected ? 'bg-muted font-medium' : 'hover:bg-muted/60'
            )}
          >
            <ProviderLogo provider={getAiProviderFamilyVisual(family.id)} size="sm" />
            <span className={cn('min-w-0 flex-1 truncate', !status.dot && 'text-muted-foreground')}>
              {family.displayName}
            </span>
            <span className="flex shrink-0 items-center gap-1.5 text-xs font-normal tabular-nums text-muted-foreground">
              {family.entries.length > 0 && family.entries.length}
              {status.dot ? (
                <span
                  role="img"
                  aria-label={t(status.labelKey)}
                  title={t(status.labelKey)}
                  className={cn('size-2 rounded-full', status.dot)}
                />
              ) : (
                <span className="sr-only">{t(status.labelKey)}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
