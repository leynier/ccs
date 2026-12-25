import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LocalhostDisclaimer } from '@/components/shared/localhost-disclaimer';

const { useAuthMock } = vi.hoisted(() => ({
  useAuthMock: vi.fn(),
}));

vi.mock('@/contexts/auth-context', () => ({
  useAuth: useAuthMock,
}));

describe('LocalhostDisclaimer', () => {
  beforeEach(() => {
    useAuthMock.mockReset();
  });

  it('shows the local safety copy for loopback sessions', () => {
    useAuthMock.mockReturnValue({
      authEnabled: false,
      authConfigured: false,
      isLocalAccess: true,
      loading: false,
    });

    render(<LocalhostDisclaimer />);

    expect(
      screen.getByText('This dashboard runs locally. All data stays on your machine.')
    ).toBeVisible();
  });

  it('appears once per browser, even when nobody closes it', () => {
    useAuthMock.mockReturnValue({
      authEnabled: false,
      authConfigured: false,
      isLocalAccess: true,
      loading: false,
    });

    let stored: string | null = null;
    vi.mocked(localStorage.getItem).mockImplementation(() => stored);
    vi.mocked(localStorage.setItem).mockImplementation((_key, value) => {
      stored = value;
    });

    const firstVisit = render(<LocalhostDisclaimer />);
    expect(firstVisit.container).not.toBeEmptyDOMElement();
    firstVisit.unmount();

    const nextVisit = render(<LocalhostDisclaimer />);
    expect(nextVisit.container).toBeEmptyDOMElement();

    vi.mocked(localStorage.getItem).mockReset();
    vi.mocked(localStorage.setItem).mockReset();
  });

  it('does not claim the dashboard is local for authenticated remote sessions', () => {
    useAuthMock.mockReturnValue({
      authEnabled: true,
      authConfigured: true,
      isLocalAccess: false,
      loading: false,
    });

    const { container } = render(<LocalhostDisclaimer />);

    expect(container).toBeEmptyDOMElement();
  });

  it('shows the remote read-only copy when auth is disabled for remote access', () => {
    useAuthMock.mockReturnValue({
      authEnabled: false,
      authConfigured: false,
      isLocalAccess: false,
      loading: false,
    });

    render(<LocalhostDisclaimer />);

    expect(
      screen.getByText(
        'Remote dashboard access is read-only until you run ccs config auth setup for this CCS instance. Docker deployments must run it inside the container.'
      )
    ).toBeVisible();
    expect(screen.queryByLabelText('Dismiss disclaimer')).toBeNull();
  });

  it('shows the re-enable message when host credentials already exist', () => {
    useAuthMock.mockReturnValue({
      authEnabled: false,
      authConfigured: true,
      isLocalAccess: false,
      loading: false,
    });

    render(<LocalhostDisclaimer />);

    expect(
      screen.getByText(
        'Remote dashboard access is read-only because dashboard auth is currently disabled for this CCS instance. Re-enable it on the CCS host. Docker deployments must do that inside the running container.'
      )
    ).toBeVisible();
    expect(screen.queryByLabelText('Dismiss disclaimer')).toBeNull();
  });
});
