import { ActiveCorpus, buildCorpusRequest, CorpusResponse, extractCorpusToken, importCorpusToken } from './api';
import { looksLikeCorpusBundle } from './corpusBundle';
import { parseCorpusFile } from './excelCorpusParser';
import type { UiStrings } from './i18n';

/** A corpus bundle, or one corpus' token file. */
export const CORPUS_BUNDLE_FILE_ACCEPT = '.json';

/** File types a corpus can be read from: id/URN lists (.xlsx, .csv, .tsv, .txt) or a saved token. */
export const CORPUS_FILE_ACCEPT = '.xlsx,.csv,.tsv,.txt,.json,.token';

/**
 * Reads a corpus file into an active corpus: a saved Roaring token (.token.json / .txt) is imported
 * as is; otherwise the dhlabid or urn column is sent to /corpus and comes back as a token.
 * Throws with a readable message when the file holds no ids.
 */
export async function corpusFromFile(
  baseUrl: string,
  file: File,
  t: UiStrings,
  label?: string
): Promise<ActiveCorpus> {
  if (!/\.xlsx$/i.test(file.name)) {
    const text = await file.text();
    // Many corpora in one file: read in from the map or the search field, not as one corpus.
    if (looksLikeCorpusBundle(text)) throw new Error(t.corpusBundleElsewhere);
    const token = extractCorpusToken(text);
    if (token) {
      const { data, clientMs } = await importCorpusToken(baseUrl, token);
      return {
        enabled: true,
        label: label || file.name.replace(/(\.token)?\.(txt|json|token)$/i, ''),
        corpusToken: data.corpusToken,
        filterIds: [],
        size: data.size,
        sourceDescription: `Roaring-token (${clientMs} ms)`,
      };
    }
  }
  const extracted = await parseCorpusFile(file);
  if (extracted.dhlabids.length === 0 && extracted.urns.length === 0) {
    throw new Error(t.uploadNoIds(file.name));
  }
  const req: { dhlabids?: number[]; urns?: string[] } = {};
  if (extracted.dhlabids.length > 0) req.dhlabids = extracted.dhlabids;
  if (extracted.urns.length > 0) req.urns = extracted.urns;
  const { data, clientMs } = await buildCorpusRequest(baseUrl, req);
  const byteSize = Math.round((data.corpusToken.length * 3) / 4);
  return {
    enabled: true,
    label: label || file.name.replace(/\.(xlsx|csv|tsv|txt)$/i, ''),
    corpusToken: data.corpusToken,
    filterIds: [],
    size: data.size,
    sourceDescription: `Roaring (${byteSize} B · ${clientMs} ms)${unknownNote(data, t)}`,
  };
}

function unknownNote(data: CorpusResponse, t: UiStrings): string {
  return data.unknownUrns > 0 ? ` · ${data.unknownUrns.toLocaleString('nb-NO')} ${t.unknownUrnsNote}` : '';
}

/**
 * A corpus token pasted as text, as «Del» copies it: a message followed by the token file's JSON. Only the
 * JSON form counts, so ordinary words pasted into the search field are never taken for a token.
 */
export function corpusFromPastedText(text: string): { label: string; corpusToken: string } | null {
  const m = text.match(/\{[^{}]*"corpusToken"\s*:\s*"[A-Za-z0-9+/_=-]{16,}"[^{}]*\}/);
  if (!m) return null;
  try {
    const parsed = JSON.parse(m[0]) as { label?: unknown; corpusToken?: unknown };
    if (typeof parsed.corpusToken !== 'string') return null;
    return { label: typeof parsed.label === 'string' ? parsed.label : '', corpusToken: parsed.corpusToken };
  } catch {
    return null;
  }
}

/** Imports a pasted token as the active corpus, checked against the server. */
export async function importPastedCorpus(
  baseUrl: string,
  pasted: { label: string; corpusToken: string },
  fallbackLabel: string
): Promise<ActiveCorpus> {
  const { data, clientMs } = await importCorpusToken(baseUrl, pasted.corpusToken);
  return {
    enabled: true,
    label: pasted.label || fallbackLabel,
    corpusToken: data.corpusToken,
    filterIds: [],
    size: data.size,
    sourceDescription: `Roaring-token (${clientMs} ms)`,
  };
}
