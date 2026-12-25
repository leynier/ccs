import type { UnifiedQuotaResult } from '@/hooks/use-cliproxy-stats';
import { getClaudeWindowScope } from '@/lib/claude-quota';
import {
  getCodexQuotaBreakdown,
  getProviderMinQuota,
  getProviderResetTime,
  getQuotaFailureInfo,
  isClaudeQuotaResult,
  isCodexQuotaResult,
} from '@/lib/utils';

export const LOW_CAPACITY_PERCENT = 20;

export interface CapacityWindow {
  id: string;
  kind: '5h' | 'weekly' | 'model' | 'quota';
  /** Provider-supplied name, used for model-specific windows. */
  label?: string;
  remainingPercent: number;
  resetAt: string | null;
  exhausted: boolean;
}

export type CapacityState =
  | 'ready'
  | 'low'
  | 'exhausted'
  | 'paused'
  | 'attention'
  | 'loading'
  | 'unknown';

export interface AccountCapacity {
  state: CapacityState;
  windows: CapacityWindow[];
  /** When an exhausted account can take requests again; null when not reported. */
  availableAt: string | null;
  /** Short label and guidance for `attention`. */
  issue: { label: string; hint: string | null } | null;
}

function toWindow(window: Omit<CapacityWindow, 'exhausted'>, rejected = false): CapacityWindow {
  const remainingPercent = Math.max(0, Math.min(100, window.remainingPercent));
  return { ...window, remainingPercent, exhausted: rejected || Math.round(remainingPercent) <= 0 };
}

function getWindows(provider: string, quota: UnifiedQuotaResult): CapacityWindow[] {
  const normalized = provider.toLowerCase();

  if ((normalized === 'claude' || normalized === 'anthropic') && isClaudeQuotaResult(quota)) {
    return quota.windows.map((window) => {
      const isAccountWide = getClaudeWindowScope(window) === 'account';
      return toWindow(
        {
          id: window.rateLimitType,
          kind: !isAccountWide ? 'model' : window.rateLimitType === 'five_hour' ? '5h' : 'weekly',
          label: window.modelLabel ?? window.label,
          remainingPercent: window.remainingPercent,
          resetAt: window.resetAt,
        },
        window.status === 'rejected'
      );
    });
  }

  if (normalized === 'codex' && isCodexQuotaResult(quota)) {
    const { fiveHourWindow, weeklyWindow } = getCodexQuotaBreakdown(quota.windows);
    const windows: CapacityWindow[] = [];
    if (fiveHourWindow) windows.push(toWindow({ ...fiveHourWindow, id: 'five_hour', kind: '5h' }));
    if (weeklyWindow) windows.push(toWindow({ ...weeklyWindow, id: 'weekly', kind: 'weekly' }));
    return windows;
  }

  const minimum = getProviderMinQuota(provider, quota);
  if (minimum === null) return [];
  return [
    toWindow({
      id: 'quota',
      kind: 'quota',
      remainingPercent: minimum,
      resetAt: getProviderResetTime(provider, quota),
    }),
  ];
}

/**
 * Collapse a provider quota payload into "can this account take a request?".
 * Model-specific windows are reported but never decide account availability,
 * matching the backend quota contract (docs/claude-scoped-quotas.md).
 */
export function getAccountCapacity(input: {
  provider: string;
  paused?: boolean;
  quota?: UnifiedQuotaResult | null;
  isLoading?: boolean;
}): AccountCapacity {
  const { provider, paused, quota, isLoading } = input;
  const windows = quota?.success ? getWindows(provider, quota) : [];
  const base = { windows, availableAt: null, issue: null };

  if (paused) return { ...base, state: 'paused' };
  if (!quota) return { ...base, state: isLoading ? 'loading' : 'unknown' };

  const failure = getQuotaFailureInfo(quota);
  if (failure) {
    return {
      ...base,
      state: 'attention',
      issue: { label: failure.label, hint: failure.actionHint ?? failure.summary },
    };
  }

  const deciding = windows.filter((window) => window.kind !== 'model');
  if (deciding.length === 0) return { ...base, state: 'unknown' };

  const blocking = deciding.filter((window) => window.exhausted);
  if (blocking.length > 0) {
    // Every exhausted window has to reset, so the latest one decides. An
    // unreported reset means the return time is unknown, not sooner.
    const resets = blocking.map((window) => window.resetAt);
    const availableAt = resets.every((reset): reset is string => Boolean(reset))
      ? resets.reduce((latest, reset) => (Date.parse(reset) > Date.parse(latest) ? reset : latest))
      : null;
    return { ...base, state: 'exhausted', availableAt };
  }

  const minimum = Math.min(...deciding.map((window) => window.remainingPercent));
  return { ...base, state: minimum <= LOW_CAPACITY_PERCENT ? 'low' : 'ready' };
}

/** Providers that do not report quota are still routable, so `unknown` counts as usable. */
export function canTakeRequests(capacity: AccountCapacity): boolean {
  return ['ready', 'low', 'unknown'].includes(capacity.state);
}

/** Compact countdown such as `45m`, `2h 14m` or `3d 4h`; null once elapsed or invalid. */
export function formatCountdown(target: string | null, now: number): string | null {
  if (!target) return null;
  const minutes = Math.ceil((Date.parse(target) - now) / 60_000);
  if (!Number.isFinite(minutes) || minutes <= 0) return null;
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return minutes % 60 ? `${hours}h ${minutes % 60}m` : `${hours}h`;
  const days = Math.floor(hours / 24);
  return hours % 24 ? `${days}d ${hours % 24}h` : `${days}d`;
}
