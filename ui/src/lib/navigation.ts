import {
  Activity,
  BarChart3,
  FolderOpen,
  Gauge,
  Github,
  Home,
  Key,
  Megaphone,
  Puzzle,
  ScrollText,
  Settings,
  Sparkles,
  TerminalSquare,
  Users,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/**
 * Single source of truth for dashboard destinations. The sidebar, the topbar
 * title, `document.title` and the command palette all read from here.
 */
export interface NavItem {
  path: string;
  label: string;
  icon?: LucideIcon;
  /** Monochrome (black) SVG; inverted in dark mode by the renderer. */
  iconSrc?: string;
}

export interface NavGroup {
  id: string;
  title: string;
  items: NavItem[];
  /** Rendered collapsed at the end of the sidebar unless one of its pages is open. */
  secondary?: boolean;
}

export function buildNavGroups(t: (key: string) => string, cliproxyLabel: string): NavGroup[] {
  return [
    {
      id: 'general',
      title: t('nav.general'),
      items: [
        { path: '/', icon: Home, label: t('nav.home') },
        { path: '/analytics', icon: BarChart3, label: t('nav.analytics') },
      ],
    },
    {
      id: 'cliproxy',
      title: cliproxyLabel,
      items: [
        { path: '/cliproxy', icon: Zap, label: t('nav.cliproxyOverview') },
        { path: '/cliproxy/ai-providers', icon: Sparkles, label: t('shell.aiProviders') },
        { path: '/cliproxy/control-panel', icon: Gauge, label: t('nav.controlPanel') },
      ],
    },
    {
      id: 'identity',
      title: t('nav.identityAccess'),
      items: [
        { path: '/providers', icon: Key, label: t('nav.apiProfiles') },
        { path: '/accounts', icon: Users, label: t('nav.accounts') },
        { path: '/shared', icon: FolderOpen, label: t('nav.sharedData') },
      ],
    },
    {
      id: 'clis',
      title: t('nav.compatibleClis'),
      items: [
        { path: '/claude-extension', icon: Puzzle, label: t('nav.claudeExtension') },
        { path: '/codex', iconSrc: '/assets/sidebar/codex.svg', label: 'Codex CLI' },
        { path: '/droid', icon: TerminalSquare, label: t('nav.factoryDroid') },
      ],
    },
    {
      id: 'system',
      title: t('nav.system'),
      items: [
        { path: '/health', icon: Activity, label: t('nav.health') },
        { path: '/logs', icon: ScrollText, label: t('nav.logs') },
        { path: '/settings', icon: Settings, label: t('nav.settings') },
      ],
    },
    {
      id: 'deprecated',
      title: t('nav.deprecated'),
      secondary: true,
      items: [
        { path: '/copilot', icon: Github, label: t('nav.githubCopilot') },
        {
          path: '/legacy/cursor',
          iconSrc: '/assets/sidebar/cursor.svg',
          label: t('nav.cursorIde'),
        },
      ],
    },
  ];
}

/** Pages reachable from menus and the palette but not listed in the sidebar. */
export function buildUtilityNavItems(t: (key: string) => string): NavItem[] {
  return [{ path: '/updates', icon: Megaphone, label: t('shell.updates') }];
}

export interface CurrentNavLocation {
  group: string | null;
  label: string;
}

export function findNavLocation(
  pathname: string,
  groups: NavGroup[],
  utilityItems: NavItem[]
): CurrentNavLocation | null {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  for (const group of groups) {
    const item = group.items.find((candidate) => candidate.path === normalized);
    if (item) return { group: group.id === 'general' ? null : group.title, label: item.label };
  }
  const utility = utilityItems.find((candidate) => candidate.path === normalized);
  return utility ? { group: null, label: utility.label } : null;
}
