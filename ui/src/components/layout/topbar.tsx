import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ChevronRight, PanelLeft, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { UserMenu } from '@/components/auth/user-menu';
import { CommandPalette } from '@/components/layout/command-palette';
import { MoreMenu } from '@/components/layout/more-menu';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { ConnectionIndicator } from '@/components/shared/connection-indicator';
import { PrivacyToggle } from '@/components/shared/privacy-toggle';
import { useNavigation } from '@/hooks/use-navigation';
import { useSidebar } from '@/hooks/use-sidebar';
import { findNavLocation } from '@/lib/navigation';

const IS_APPLE =
  typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(navigator.platform ?? '');

export function Topbar() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { groups, utilityItems } = useNavigation();
  const { toggleSidebar, isMobile } = useSidebar();
  const [paletteOpen, setPaletteOpen] = useState(false);

  const location = findNavLocation(pathname, groups, utilityItems);
  const title = location?.label ?? t('notFound.title');

  useEffect(() => {
    document.title = `${title} | CCS`;
  }, [title]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setPaletteOpen((value) => !value);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const sidebarLabel = isMobile ? t('shell.openNavigation') : t('shell.toggleSidebar');

  return (
    <header className="z-20 flex h-12 shrink-0 items-center gap-2 border-b bg-card px-2 sm:px-3">
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={toggleSidebar}
        aria-label={sidebarLabel}
        title={sidebarLabel}
        className="text-muted-foreground"
      >
        <PanelLeft />
      </Button>
      <div className="flex min-w-0 flex-1 items-center gap-1.5">
        {location?.group && (
          <>
            <span className="hidden truncate text-sm text-muted-foreground sm:inline">
              {location.group}
            </span>
            <ChevronRight
              aria-hidden
              className="hidden size-3.5 shrink-0 text-muted-foreground sm:block"
            />
          </>
        )}
        <div className="min-w-0">
          {location?.group && (
            <p className="truncate text-[11px] leading-tight text-muted-foreground sm:hidden">
              {location.group}
            </p>
          )}
          <h1 className="truncate text-sm font-semibold leading-tight">{title}</h1>
        </div>
      </div>
      <div className="flex shrink-0 items-center sm:gap-1">
        <span className="contents max-[359px]:hidden">
          <ConnectionIndicator />
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setPaletteOpen(true)}
          aria-label={t('commandPalette.title')}
          className="border-border px-2 font-normal text-muted-foreground max-sm:size-8 max-sm:border-transparent max-sm:bg-transparent dark:max-sm:border-transparent dark:max-sm:bg-transparent lg:mx-1 lg:w-52 lg:justify-start"
        >
          <Search />
          <span className="hidden lg:inline">{t('shell.search')}</span>
          <kbd className="ml-auto hidden font-sans text-xs text-muted-foreground lg:inline">
            {IS_APPLE ? '⌘K' : 'Ctrl K'}
          </kbd>
        </Button>
        <PrivacyToggle />
        <span className="hidden sm:inline-flex">
          <ThemeToggle />
        </span>
        <MoreMenu />
        <UserMenu />
      </div>
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </header>
  );
}
