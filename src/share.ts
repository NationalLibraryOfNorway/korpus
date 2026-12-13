/**
 * Sharing without links that must be kept alive: the thing itself travels. Where the system share sheet takes
 * files (Safari, Chrome on Windows, phones) the file goes there with a short message; elsewhere it is copied to
 * the clipboard, as text (a corpus token) or as a picture (a figure), to paste into a mail or chat.
 */
export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

function canShareFile(file: File): boolean {
  try {
    return typeof navigator.share === 'function' && !!navigator.canShare?.({ files: [file] });
  } catch {
    return false;
  }
}

async function viaShareSheet(file: File, title: string, text: string): Promise<ShareOutcome> {
  try {
    await navigator.share({ files: [file], title, text });
    return 'shared';
  } catch (err) {
    return err instanceof DOMException && err.name === 'AbortError' ? 'cancelled' : 'failed';
  }
}

/** A corpus as its token file, the same as «Last ned token» saves. */
export function corpusTokenFile(c: { label: string; size: number; corpusToken: string }): File {
  const json = JSON.stringify({ label: c.label, size: c.size, corpusToken: c.corpusToken });
  const name = `${(c.label || 'korpus').replace(/[^\p{L}\p{N}_-]+/gu, '_')}.token.json`;
  return new File([json], name, { type: 'application/json' });
}

/** Shares a corpus token file with a message, or copies message and token as text to paste into the app. */
export async function shareCorpus(file: File, title: string, text: string): Promise<ShareOutcome> {
  if (canShareFile(file)) return viaShareSheet(file, title, text);
  try {
    await navigator.clipboard.writeText(`${text}\n\n${await file.text()}`);
    return 'copied';
  } catch {
    return 'failed';
  }
}

/** Shares a figure as a PNG, or copies it to the clipboard as a picture. */
export async function shareImage(file: File, title: string, text: string): Promise<ShareOutcome> {
  // The picture is drawn first, so the click may no longer count when the sheet is asked for: copy it then.
  if (canShareFile(file)) {
    const outcome = await viaShareSheet(file, title, text);
    if (outcome !== 'failed') return outcome;
  }
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': file })]);
    return 'copied';
  } catch {
    return 'failed';
  }
}

/** The app's own address, without search or hash, for share messages. */
export function appAddress(): string {
  return `${location.origin}${location.pathname}`;
}
