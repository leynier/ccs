import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Moon, Search, Settings, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { NavIcon } from '@/components/layout/nav-icon';
import { usePrivacy } from '@/contexts/privacy-context';
import { useNavigation } from '@/hooks/use-navigation';
import { useTheme } from '@/hooks/use-theme';
import { SETTINGS_TABS } from '@/pages/settings/settings-tabs';
import { cn } from '@/lib/utils';

interface PaletteEntry {
  id: string;
  group: string;
  label: string;
  icon: ReactNode;
  run: () => void;
}

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="top-3 sm:top-[12dvh] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl"
      >
        <DialogTitle className="sr-only">{t('commandPalette.title')}</DialogTitle>
        {/* Mounted per opening, so query and selection always start clean. */}
        <PaletteBody onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function PaletteBody({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { groups, utilityItems } = useNavigation();
  const { isDark, setTheme } = useTheme();
  const { privacyMode, togglePrivacyMode } = usePrivacy();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const listId = useId();
  const listRef = useRef<HTMLDivElement>(null);

  const entries = useMemo<PaletteEntry[]>(() => {
    const pages = groups.flatMap((group) =>
      group.items.map((item) => ({
        id: item.path,
        group: group.title,
        label: item.label,
        icon: <NavIcon item={item} />,
        run: () => navigate(item.path),
      }))
    );
    const settings = SETTINGS_TABS.map((tab) => ({
      id: `settings:${tab.value}`,
      group: t('nav.settings'),
      label: t(tab.labelKey),
      icon: <Settings className="size-4" />,
      run: () => navigate(`/settings?tab=${tab.value}`),
    }));
    const actions: PaletteEntry[] = [
      {
        id: 'action:theme',
        group: t('commandPalette.actions'),
        label: isDark ? t('commandPalette.useLight') : t('commandPalette.useDark'),
        icon: isDark ? <Sun className="size-4" /> : <Moon className="size-4" />,
        run: () => setTheme(isDark ? 'light' : 'dark'),
      },
      {
        id: 'action:privacy',
        group: t('commandPalette.actions'),
        label: privacyMode ? t('commandPalette.showPersonal') : t('commandPalette.hidePersonal'),
        icon: privacyMode ? <Eye className="size-4" /> : <EyeOff className="size-4" />,
        run: togglePrivacyMode,
      },
      ...utilityItems.map((item) => ({
        id: item.path,
        group: t('shell.resources'),
        label: item.label,
        icon: <NavIcon item={item} />,
        run: () => navigate(item.path),
      })),
    ];
    return [...pages, ...settings, ...actions];
  }, [groups, isDark, navigate, privacyMode, setTheme, t, togglePrivacyMode, utilityItems]);

  const matches = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    return entries.filter((entry) => {
      const haystack = `${entry.group} ${entry.label}`.toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
  }, [entries, query]);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, matches]);

  const runEntry = (entry: PaletteEntry | undefined) => {
    if (!entry) return;
    onDone();
    entry.run();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (matches.length === 0) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActiveIndex((index) => (index + step + matches.length) % matches.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      runEntry(matches[activeIndex]);
    }
  };

  return (
    <>
      <div className="flex items-center gap-2.5 border-b px-4">
        <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        <input
          autoFocus
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={matches[activeIndex] ? `${listId}-${activeIndex}` : undefined}
          aria-label={t('commandPalette.title')}
          placeholder={t('commandPalette.placeholder')}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={onKeyDown}
          className="h-12 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm"
        />
      </div>
      <div
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label={t('commandPalette.title')}
        className="max-h-[min(24rem,55dvh)] overflow-y-auto p-2"
      >
        {matches.length === 0 && (
          <p className="px-3 py-8 text-center text-sm text-muted-foreground">
            {t('commandPalette.empty', { query })}
          </p>
        )}
        {matches.map((entry, index) => (
          <div key={entry.id}>
            {entry.group !== matches[index - 1]?.group && (
              <p className="px-2 pb-1 pt-2 text-xs text-muted-foreground">{entry.group}</p>
            )}
            <div
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              onClick={() => runEntry(entry)}
              onPointerMove={() => setActiveIndex(index)}
              className={cn(
                'flex h-9 pointer-coarse:h-11 cursor-pointer items-center gap-2.5 rounded-md px-2 text-sm text-muted-foreground',
                index === activeIndex && 'bg-muted text-foreground'
              )}
            >
              {entry.icon}
              <span className="truncate text-foreground">{entry.label}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
