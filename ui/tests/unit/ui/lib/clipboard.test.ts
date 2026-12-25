import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { copyToClipboard } from '@/lib/clipboard';

describe('copyToClipboard', () => {
  const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard');

  function setClipboard(value: unknown) {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value });
  }

  beforeEach(() => {
    document.execCommand = vi.fn(() => true);
  });

  afterEach(() => {
    if (original) Object.defineProperty(navigator, 'clipboard', original);
    else setClipboard(undefined);
  });

  it('uses the async clipboard API when the context provides it', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard({ writeText });

    await expect(copyToClipboard('ccs doctor')).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith('ccs doctor');
    expect(document.execCommand).not.toHaveBeenCalled();
  });

  it('falls back on plain HTTP origins, where navigator.clipboard is undefined', async () => {
    setClipboard(undefined);

    await expect(copyToClipboard('ccs doctor')).resolves.toBe(true);
    expect(document.execCommand).toHaveBeenCalledWith('copy');
    expect(document.querySelector('textarea')).toBeNull();
  });

  it('reports failure instead of claiming success', async () => {
    setClipboard({ writeText: vi.fn().mockRejectedValue(new Error('denied')) });
    vi.mocked(document.execCommand).mockReturnValue(false);

    await expect(copyToClipboard('secret')).resolves.toBe(false);
  });
});
