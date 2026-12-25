import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/use-theme';
import { useTranslation } from 'react-i18next';

export function ThemeToggle() {
  const { isDark, setTheme } = useTheme();
  const { t } = useTranslation();
  const label = isDark ? t('commandPalette.useLight') : t('commandPalette.useDark');

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={label}
      title={label}
    >
      {isDark ? <Moon /> : <Sun />}
    </Button>
  );
}
