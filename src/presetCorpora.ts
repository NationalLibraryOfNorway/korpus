import { ActiveCorpus, buildCorpusRequest } from './api';
import { namedPeriodRanges, rangesNode } from './periods';

/**
 * Corpora ready from the start, kept as recipes (a /corpus query), not as tokens: about 100 bytes each in the
 * app, built on first use (a few hundred ms) and cached for the session, and they follow the collection as it
 * grows. Labels and notes are in i18n (`presetCorpusLabel`, `presetCorpusNote`).
 */
export type PresetCorpusId =
  | 'fiction'
  | 'nonfiction'
  | 'history'
  | 'social'
  | 'religion'
  | 'biology'
  | 'medicine'
  | 'chemistry'
  | 'food'
  | 'easter'
  | 'summer';

export interface PresetCorpus {
  id: PresetCorpusId;
  doctype: string[];
  query: () => Record<string, unknown>;
}

const FROM = 1950;
const TO = 2025;
const years = { k: 'year', from: FROM, to: TO };
const books = { k: 'doctype', v: 'digibok' };
const ddc = (...prefixes: string[]) =>
  prefixes.length === 1 ? { k: 'ddc', prefix: prefixes[0] } : { or: prefixes.map((p) => ({ k: 'ddc', prefix: p })) };
const bookQuery = (node: Record<string, unknown>) => () => ({ and: [node, years, books] });
const newsPeriod = (period: 'easter' | 'summer') => () => ({
  and: [rangesNode(namedPeriodRanges(period, FROM, TO)), { k: 'doctype', v: 'digavis' }],
});

/** In menu order: literature, then subjects by Dewey, then newspaper periods. */
export const PRESET_CORPORA: PresetCorpus[] = [
  { id: 'fiction', doctype: ['digibok'], query: bookQuery({ k: 'literaryform', v: 'Skjønnlitteratur' }) },
  { id: 'nonfiction', doctype: ['digibok'], query: bookQuery({ k: 'literaryform', v: 'Faglitteratur' }) },
  // History proper: 930–990 (900–920 is geography, travel, biography and genealogy).
  { id: 'history', doctype: ['digibok'], query: bookQuery(ddc('93', '94', '95', '96', '97', '98', '99')) },
  { id: 'social', doctype: ['digibok'], query: bookQuery(ddc('3')) },
  { id: 'religion', doctype: ['digibok'], query: bookQuery(ddc('2')) },
  // Biology with botany and zoology: 570–590.
  { id: 'biology', doctype: ['digibok'], query: bookQuery(ddc('57', '58', '59')) },
  // Medicine and health: 610–619.
  { id: 'medicine', doctype: ['digibok'], query: bookQuery(ddc('61')) },
  { id: 'chemistry', doctype: ['digibok'], query: bookQuery(ddc('54')) },
  { id: 'food', doctype: ['digibok'], query: bookQuery(ddc('641')) },
  { id: 'easter', doctype: ['digavis'], query: newsPeriod('easter') },
  { id: 'summer', doctype: ['digavis'], query: newsPeriod('summer') },
];

export const PRESET_ID_PREFIX = 'preset:';

const CACHE_KEY = 'neo-dhlab-preset-corpora';
type Built = { corpusToken: string; size: number; ms: number };

function readCache(): Record<string, Built> {
  try {
    return JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? '{}') as Record<string, Built>;
  } catch {
    return {};
  }
}

const memory: Record<string, Built> = readCache();
const inflight = new Map<string, Promise<Built>>();

/** The token for a preset, built once per session (cached in sessionStorage across reloads). */
export function cachedPreset(id: PresetCorpusId): Built | undefined {
  return memory[id];
}

export async function buildPreset(baseUrl: string, preset: PresetCorpus): Promise<Built> {
  const hit = memory[preset.id];
  if (hit) return hit;
  const running = inflight.get(preset.id);
  if (running) return running;
  const p = (async () => {
    const { data, clientMs } = await buildCorpusRequest(baseUrl, { query: preset.query() });
    const built = { corpusToken: data.corpusToken, size: data.size, ms: clientMs };
    memory[preset.id] = built;
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify(memory));
    } catch {
      // storage full: the memory copy still serves this page
    }
    return built;
  })();
  inflight.set(preset.id, p);
  try {
    return await p;
  } finally {
    inflight.delete(preset.id);
  }
}

/** The preset as the app's active corpus. `presetId` keeps it out of «Mine korpus». */
export function presetAsCorpus(preset: PresetCorpus, built: Built, label: string): ActiveCorpus {
  return {
    enabled: true,
    label,
    corpusToken: built.corpusToken,
    filterIds: [],
    size: built.size,
    sourceDescription: `Roaring (${built.ms} ms)`,
    doctype: preset.doctype,
    presetId: preset.id,
  };
}
