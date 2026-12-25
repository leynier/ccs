/**
 * Copy text in any context the dashboard runs in.
 *
 * `navigator.clipboard` only exists on HTTPS and localhost. A dashboard opened
 * over plain HTTP on a LAN or VPN address has no such API, so fall back to a
 * selection-based copy there. Resolves to whether the text was copied.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Permission denied or document not focused: the fallback may still work.
    }
  }

  const previouslyFocused = document.activeElement;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  // Inside an open dialog: focus traps reject selections made elsewhere in the page.
  const host = previouslyFocused?.closest('[role="dialog"], [role="alertdialog"]') ?? document.body;
  host.appendChild(textarea);
  textarea.select();

  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    textarea.remove();
    if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
  }
}
