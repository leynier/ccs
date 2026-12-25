import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render as rtlRender, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CommandPalette } from '@/components/layout/command-palette';
import { PrivacyProvider } from '@/contexts/privacy-context';
import { buildNavGroups, buildUtilityNavItems, findNavLocation } from '@/lib/navigation';

vi.mock('@/hooks/use-cliproxy', () => ({
  useCliproxyUpdateCheck: () => ({ data: { backendLabel: 'CLIProxy' } }),
}));

function CurrentLocation() {
  const { pathname, search } = useLocation();
  return <output data-testid="location">{`${pathname}${search}`}</output>;
}

function renderPalette(onOpenChange = vi.fn()) {
  rtlRender(
    <QueryClientProvider client={new QueryClient()}>
      <PrivacyProvider>
        <MemoryRouter>
          <CommandPalette open onOpenChange={onOpenChange} />
          <CurrentLocation />
        </MemoryRouter>
      </PrivacyProvider>
    </QueryClientProvider>
  );
  return onOpenChange;
}

describe('navigation lookup', () => {
  const groups = buildNavGroups((key) => key, 'CLIProxy');
  const utility = buildUtilityNavItems((key) => key);

  it('resolves nested, trailing-slash and unknown paths', () => {
    expect(findNavLocation('/cliproxy/ai-providers', groups, utility)).toEqual({
      group: 'CLIProxy',
      label: 'shell.aiProviders',
    });
    expect(findNavLocation('/health/', groups, utility)?.label).toBe('nav.health');
    expect(findNavLocation('/updates', groups, utility)?.label).toBe('shell.updates');
    expect(findNavLocation('/nope', groups, utility)).toBeNull();
  });
});

describe('CommandPalette', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('filters by section and page, and opens the match with Enter', async () => {
    const onOpenChange = renderPalette();

    await userEvent.type(screen.getByRole('combobox'), 'settings web');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    await userEvent.keyboard('{Enter}');

    expect(screen.getByTestId('location')).toHaveTextContent('/settings?tab=websearch');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('moves the selection with the arrow keys and wraps around', async () => {
    renderPalette();
    const options = screen.getAllByRole('option');

    await userEvent.keyboard('{ArrowDown}');
    expect(options[1]).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    expect(options[options.length - 1]).toHaveAttribute('aria-selected', 'true');
  });

  it('says so when nothing matches', async () => {
    renderPalette();

    await userEvent.type(screen.getByRole('combobox'), 'zzzz');
    expect(screen.queryAllByRole('option')).toHaveLength(0);
    expect(screen.getByText(/zzzz/)).toBeInTheDocument();
  });
});
