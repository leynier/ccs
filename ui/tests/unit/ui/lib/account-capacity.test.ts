import { describe, expect, it } from 'vitest';
import type { ClaudeQuotaResult, ClaudeQuotaWindow } from '@/lib/api-client';
import { canTakeRequests, formatCountdown, getAccountCapacity } from '@/lib/account-capacity';

function claudeWindow(overrides: Partial<ClaudeQuotaWindow>): ClaudeQuotaWindow {
  const remainingPercent = overrides.remainingPercent ?? 50;
  return {
    rateLimitType: 'five_hour',
    label: '5h',
    status: 'allowed',
    utilization: null,
    usedPercent: 100 - remainingPercent,
    remainingPercent,
    resetAt: null,
    ...overrides,
  };
}

function claudeQuota(windows: ClaudeQuotaWindow[]): ClaudeQuotaResult {
  return { success: true, windows, lastUpdated: 1 };
}

describe('getAccountCapacity', () => {
  it('waits for the latest reset when several account windows are exhausted', () => {
    const capacity = getAccountCapacity({
      provider: 'claude',
      quota: claudeQuota([
        claudeWindow({ remainingPercent: 0, resetAt: '2026-01-01T02:00:00Z' }),
        claudeWindow({
          rateLimitType: 'seven_day',
          remainingPercent: 0,
          resetAt: '2026-01-04T00:00:00Z',
        }),
      ]),
    });

    expect(capacity.state).toBe('exhausted');
    expect(capacity.availableAt).toBe('2026-01-04T00:00:00Z');
    expect(canTakeRequests(capacity)).toBe(false);
  });

  it('does not promise a return time when a blocking window reports no reset', () => {
    const capacity = getAccountCapacity({
      provider: 'claude',
      quota: claudeQuota([
        claudeWindow({ remainingPercent: 0, resetAt: '2026-01-01T02:00:00Z' }),
        claudeWindow({ rateLimitType: 'seven_day', remainingPercent: 0, resetAt: null }),
      ]),
    });

    expect(capacity.state).toBe('exhausted');
    expect(capacity.availableAt).toBeNull();
  });

  it('shows model windows without letting them block the account', () => {
    const capacity = getAccountCapacity({
      provider: 'claude',
      quota: claudeQuota([
        claudeWindow({ remainingPercent: 80 }),
        claudeWindow({
          rateLimitType: 'seven_day_opus',
          modelLabel: 'Opus',
          remainingPercent: 0,
        }),
      ]),
    });

    expect(capacity.state).toBe('ready');
    expect(capacity.windows).toHaveLength(2);
    expect(capacity.windows[1]).toMatchObject({ kind: 'model', label: 'Opus', exhausted: true });
  });

  it('flags low capacity, and pause wins over quota', () => {
    const quota = claudeQuota([claudeWindow({ remainingPercent: 12 })]);

    expect(getAccountCapacity({ provider: 'claude', quota }).state).toBe('low');
    expect(getAccountCapacity({ provider: 'claude', quota, paused: true }).state).toBe('paused');
  });

  it('separates a failed query from a provider that reports no quota', () => {
    const failed = getAccountCapacity({
      provider: 'claude',
      quota: { ...claudeQuota([]), success: false, error: 'Token expired', needsReauth: true },
    });
    const silent = getAccountCapacity({ provider: 'kiro', quota: null });

    expect(failed.state).toBe('attention');
    expect(failed.issue?.label).toBeTruthy();
    expect(canTakeRequests(failed)).toBe(false);
    expect(silent.state).toBe('unknown');
    expect(canTakeRequests(silent)).toBe(true);
  });
});

describe('formatCountdown', () => {
  const now = Date.parse('2026-01-01T00:00:00Z');

  it.each([
    ['2026-01-01T00:45:00Z', '45m'],
    ['2026-01-01T02:14:00Z', '2h 14m'],
    ['2026-01-01T03:00:00Z', '3h'],
    ['2026-01-04T04:00:00Z', '3d 4h'],
    ['2025-12-31T23:59:00Z', null],
    ['not-a-date', null],
    [null, null],
  ])('formats %s as %s', (target, expected) => {
    expect(formatCountdown(target, now)).toBe(expected);
  });
});
