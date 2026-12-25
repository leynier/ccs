import {
  Archive,
  Brain,
  Globe,
  Image as ImageIcon,
  KeyRound,
  MessageSquare,
  Monitor,
  Server,
  Settings2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { SettingsTab } from './types';

/** Ordered settings sections. Values double as the `?tab=` URL parameter. */
export const SETTINGS_TABS: ReadonlyArray<{
  value: SettingsTab;
  labelKey: string;
  icon: LucideIcon;
}> = [
  { value: 'proxy', labelKey: 'settingsTabs.proxy', icon: Server },
  { value: 'thinking', labelKey: 'settingsTabs.think', icon: Brain },
  { value: 'websearch', labelKey: 'settingsTabs.web', icon: Globe },
  { value: 'image', labelKey: 'settingsTabs.image', icon: ImageIcon },
  { value: 'browser', labelKey: 'settingsTabs.browser', icon: Monitor },
  { value: 'channels', labelKey: 'settingsTabs.channels', icon: MessageSquare },
  { value: 'globalenv', labelKey: 'settingsTabs.env', icon: Settings2 },
  { value: 'auth', labelKey: 'settingsTabs.auth', icon: KeyRound },
  { value: 'backups', labelKey: 'settingsTabs.backup', icon: Archive },
];

/** Resolve a `?tab=` value; case-insensitive, with the legacy `imageanalysis` alias. */
export function resolveSettingsTab(tabParam: string | null | undefined): SettingsTab {
  const normalized = tabParam?.toLowerCase();
  if (normalized === 'imageanalysis') return 'image';
  return SETTINGS_TABS.find((tab) => tab.value === normalized)?.value ?? 'websearch';
}
