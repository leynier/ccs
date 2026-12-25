import { Monitor, Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Theme } from '@/contexts/theme-context';
import { useTheme } from '@/hooks/use-theme';
import { cn } from '@/lib/utils';

const OPTIONS = [
  { value: 'system', labelKey: 'shell.themeSystem', icon: Monitor },
  { value: 'light', labelKey: 'shell.themeLight', icon: Sun },
  { value: 'dark', labelKey: 'shell.themeDark', icon: Moon },
] as const satisfies ReadonlyArray<{ value: Theme; labelKey: string; icon: typeof Sun }>;

/** Three-way theme control, so "follow the system" stays reachable after a manual choice. */
export function ThemeSelector() {
  const { theme, setTheme } = useTheme();
  const { t } = useTranslation();

  return (
    <div
      role="radiogroup"
      aria-label={t('shell.theme')}
      className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1"
    >
      {OPTIONS.map(({ value, labelKey, icon: Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={theme === value}
          onClick={() => setTheme(value)}
          className={cn(
            'flex h-7 pointer-coarse:h-9 items-center justify-center gap-1.5 rounded-md text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
            theme === value && 'bg-card font-medium text-foreground shadow-sm'
          )}
        >
          <Icon aria-hidden className="size-3.5" />
          {t(labelKey)}
        </button>
      ))}
    </div>
  );
}
