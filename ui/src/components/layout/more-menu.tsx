import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Bug, Ellipsis, Heart, Megaphone, MonitorDot } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { LanguageSwitcher } from '@/components/layout/language-switcher';
import { ThemeSelector } from '@/components/layout/theme-selector';

const LINKS: ReadonlyArray<{ href: string; labelKey: string; icon: LucideIcon | string }> = [
  { href: 'https://docs.ccs.kaitran.ca', labelKey: 'shell.docs', icon: BookOpen },
  {
    href: 'https://github.com/kaitranntt/ccs/issues',
    labelKey: 'shell.reportIssue',
    icon: Bug,
  },
  {
    href: 'https://docs.ccs.kaitran.ca/features/dashboard/ccs-bar',
    labelKey: 'ccsBarButton.label',
    icon: MonitorDot,
  },
  {
    href: 'https://claudekit.cc?ref=HMNKXOHN',
    labelKey: 'claudekitBadge.claudekit',
    icon: '/logos/claudekit-logo.png',
  },
  {
    href: 'https://github.com/sponsors/kaitranntt',
    labelKey: 'sponsorButton.sponsor',
    icon: Heart,
  },
];

const ROW_CLASS =
  'flex h-8 pointer-coarse:h-10 items-center gap-2.5 rounded-md px-2 text-sm text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:bg-muted focus-visible:text-foreground';

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      {children}
    </div>
  );
}

/** Preferences and outbound links that used to compete with page content in the topbar. */
export function MoreMenu() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={t('shell.more')} title={t('shell.more')}>
          <Ellipsis />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="max-h-[calc(100dvh-4rem)] w-64 divide-y overflow-y-auto p-0"
      >
        <Section label={t('shell.theme')}>
          <ThemeSelector />
        </Section>
        <Section label={t('layout.languageSwitcher')}>
          <LanguageSwitcher />
        </Section>
        <div className="p-1.5">
          <Link to="/updates" onClick={close} className={ROW_CLASS}>
            <Megaphone aria-hidden className="size-4" />
            {t('shell.updates')}
          </Link>
          {LINKS.map(({ href, labelKey, icon: Icon }) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={close}
              className={ROW_CLASS}
            >
              {typeof Icon === 'string' ? (
                <img src={Icon} alt="" className="size-4 rounded-sm" />
              ) : (
                <Icon aria-hidden className="size-4" />
              )}
              {t(labelKey)}
            </a>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
