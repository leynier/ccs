import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SplitView } from '@/components/layout/split-view';
import { AccountTrafficList } from '@/components/monitoring/auth-monitor/components/account-traffic-list';
import type { ProviderStats } from '@/components/monitoring/auth-monitor/types';
import { TabNavigation } from '@/pages/settings/components/tab-navigation';
import '@/lib/i18n';

const originalMatchMedia = window.matchMedia;

function setNarrow(matches: boolean) {
  window.matchMedia = ((query: string) => ({
    matches,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
}

afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

describe('SplitView', () => {
  const view = (
    <SplitView
      primary={<p>form pane</p>}
      secondary={<p>file pane</p>}
      secondaryLabel="config.toml"
    />
  );

  it('shows both panes on wide screens', () => {
    setNarrow(false);
    render(view);

    expect(screen.getByText('form pane')).toBeInTheDocument();
    expect(screen.getByText('file pane')).toBeInTheDocument();
    expect(screen.queryByRole('tab')).toBeNull();
  });

  it('gives one pane the whole narrow screen and switches between them', () => {
    setNarrow(true);
    render(view);

    expect(screen.getByText('form pane')).toBeInTheDocument();
    expect(screen.queryByText('file pane')).toBeNull();

    fireEvent.mouseDown(screen.getByRole('tab', { name: 'config.toml' }), { button: 0 });

    expect(screen.getByText('file pane')).toBeInTheDocument();
    expect(screen.queryByText('form pane')).toBeNull();
  });
});

describe('settings navigation', () => {
  it('uses a rail of buttons on wide screens', () => {
    setNarrow(false);
    render(<TabNavigation activeTab="proxy" onTabChange={vi.fn()} narrowAction={<i>file</i>} />);

    expect(screen.getAllByRole('button').length).toBeGreaterThan(1);
    expect(screen.queryByRole('combobox')).toBeNull();
    expect(screen.queryByText('file')).toBeNull();
  });

  it('uses a labelled picker with the config file action on narrow screens', () => {
    setNarrow(true);
    render(<TabNavigation activeTab="proxy" onTabChange={vi.fn()} narrowAction={<i>file</i>} />);

    expect(screen.getByRole('combobox', { name: 'Section' })).toHaveTextContent('Proxy');
    expect(screen.getByText('file')).toBeInTheDocument();
  });
});

describe('AccountTrafficList', () => {
  const stats: ProviderStats = {
    provider: 'claude',
    displayName: 'Claude',
    totalRequests: 12,
    successCount: 9,
    failureCount: 3,
    accountCount: 2,
    accounts: [
      {
        id: 'quiet',
        email: 'quiet@example.com',
        tokenFile: 'quiet.json',
        provider: 'claude',
        displayName: 'quiet',
        isDefault: false,
        successCount: 2,
        failureCount: 0,
        color: 'red',
        paused: true,
      },
      {
        id: 'busy',
        email: 'busy@example.com',
        tokenFile: 'busy.json',
        provider: 'claude',
        displayName: 'busy',
        isDefault: false,
        successCount: 7,
        failureCount: 3,
        color: 'blue',
        memberIds: ['busy-a', 'busy-b'],
      },
    ],
  };
  const onPauseToggle = vi.fn();
  const onBack = vi.fn();

  beforeEach(() => {
    onPauseToggle.mockReset();
    onBack.mockReset();
    render(
      <AccountTrafficList
        stats={stats}
        privacyMode={false}
        isPausingAccount={false}
        onBack={onBack}
        onPauseToggle={onPauseToggle}
      />
    );
  });

  it('ranks accounts by traffic and shows their failures', () => {
    const rows = screen.getAllByRole('listitem');

    expect(rows[0]).toHaveTextContent('busy@example.com');
    expect(rows[0]).toHaveTextContent('10 requests');
    expect(rows[0]).toHaveTextContent('3 failed');
    expect(rows[0]).toHaveTextContent('70%');
    expect(rows[1]).toHaveTextContent('Paused');
  });

  it('pauses every member of a grouped account and resumes a paused one', () => {
    fireEvent.click(screen.getByRole('button', { name: /Pause account/ }));
    expect(onPauseToggle).toHaveBeenLastCalledWith(['busy-a', 'busy-b'], true);

    fireEvent.click(screen.getByRole('button', { name: /Resume account/ }));
    expect(onPauseToggle).toHaveBeenLastCalledWith(['quiet'], false);
  });

  it('returns to the provider list', () => {
    fireEvent.click(screen.getByRole('button', { name: 'All providers' }));
    expect(onBack).toHaveBeenCalledOnce();
  });
});
