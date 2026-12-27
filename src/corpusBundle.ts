/**
 * The corpus bundle (Lars 2026-12-27): My corpora and the corpus families as one JSON file, to move
 * work from one place (browser, machine, address) to another. The format is versioned like the
 * collocation bundle: a reader checks `format` and `version`, and fields may be added within a
 * version but never renamed or removed. See docs/CORPUS_BUNDLE.md.
 *
 * A bundle holds names, sizes and tokens (sets of document ids), and no text from the collection.
 * Reading one in only adds: nothing the reader already has is changed, renamed or pushed out.
 */

import type { MapOp } from './components/CorpusMap';
import { CURRENT_BUILD_ID } from './changelog';
import { WHOLE_COLLECTION_PREFIX } from './compare';
import { CorpusFamily, FAMILY_PREFIX, newFamilyId } from './corpusFamilies';
import { PRESET_ID_PREFIX } from './presetCorpora';

export const CORPUS_BUNDLE_FORMAT = 'neo-dhlab.corpora';
export const CORPUS_BUNDLE_VERSION = 1;
/** Files over this size are refused unread: more than 500 large corpora would take. */
export const CORPUS_BUNDLE_MAX_BYTES = 100 * 1024 * 1024;

const OPS: MapOp[] = ['or', 'and', 'minus', 'refine', 'dedup', 'period', 'press'];
const FAMILY_OPS: NonNullable<CorpusFamily['op']>[] = ['period', 'press', 'picked', 'upload'];

export interface BundledCorpus {
  id: string;
  label: string;
  corpusToken: string;
  size: number;
  sourceDescription: string;
  savedAt: string;
  doctype?: string[];
  parents?: string[];
  op?: MapOp;
  origin?: string;
}

/** Where the cards were put on the map by hand: sideways place, and height inside the band. */
export interface BundlePlaces {
  x: Record<string, number>;
  y: Record<string, number>;
}

export interface CorpusBundle {
  format: typeof CORPUS_BUNDLE_FORMAT;
  version: typeof CORPUS_BUNDLE_VERSION;
  created: string;
  app: { name: 'neo-dhlab'; build: string };
  corpora: BundledCorpus[];
  families: CorpusFamily[];
  places: BundlePlaces;
}

export type BundleProblem = 'not-a-bundle' | 'newer-version' | 'too-big';
export class BundleError extends Error {
  constructor(public problem: BundleProblem) {
    super(problem);
  }
}

/** A bundle of the given corpora and families; `places` may hold more ids than those. */
export function makeCorpusBundle(corpora: BundledCorpus[], families: CorpusFamily[], places: BundlePlaces): CorpusBundle {
  const ids = new Set([...corpora.map((c) => c.id), ...families.map((f) => f.id)]);
  const mine = (m: Record<string, number>) => Object.fromEntries(Object.entries(m).filter(([id]) => ids.has(id)));
  return {
    format: CORPUS_BUNDLE_FORMAT,
    version: CORPUS_BUNDLE_VERSION,
    created: new Date().toISOString(),
    app: { name: 'neo-dhlab', build: CURRENT_BUILD_ID },
    corpora,
    families,
    places: { x: mine(places.x), y: mine(places.y) },
  };
}

export function corpusBundleName(): string {
  return `korpuspakke_${new Date().toISOString().slice(0, 10)}.corpora.json`;
}

const obj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const str = (v: unknown): v is string => typeof v === 'string' && v.length > 0;
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter(str) : []);
const numbers = (v: unknown): Record<string, number> =>
  obj(v) ? Object.fromEntries(Object.entries(v).filter((e): e is [string, number] => Number.isFinite(e[1]))) : {};
const isToken = (v: unknown): v is string => str(v) && /^[A-Za-z0-9+/_-]+={0,2}$/.test(v);

/** Whether a file's text is a corpus bundle (of any version). */
export function looksLikeCorpusBundle(text: string): boolean {
  return /^\s*\{/.test(text) && text.includes(`"${CORPUS_BUNDLE_FORMAT}"`);
}

/** Reads a bundle; entries that are not whole are left out. A single corpus' token file counts as a bundle of one. */
export function readCorpusBundle(text: string): CorpusBundle {
  let v: unknown;
  try {
    v = JSON.parse(text);
  } catch {
    throw new BundleError('not-a-bundle');
  }
  if (!obj(v)) throw new BundleError('not-a-bundle');
  if (v.format !== CORPUS_BUNDLE_FORMAT) {
    if (isToken(v.corpusToken) && str(v.label)) v = { version: 1, corpora: [{ id: 'one', ...v }] };
    else throw new BundleError('not-a-bundle');
  }
  const b = v as Record<string, unknown>;
  if (typeof b.version !== 'number') throw new BundleError('not-a-bundle');
  if (b.version > CORPUS_BUNDLE_VERSION) throw new BundleError('newer-version');
  const corpora = (Array.isArray(b.corpora) ? b.corpora : []).flatMap((c): BundledCorpus[] => {
    if (!obj(c) || !str(c.id) || !str(c.label) || !isToken(c.corpusToken) || !Number.isFinite(c.size)) return [];
    const doctype = strings(c.doctype);
    const parents = strings(c.parents);
    return [
      {
        id: c.id,
        label: c.label,
        corpusToken: c.corpusToken,
        size: c.size as number,
        sourceDescription: str(c.sourceDescription) ? c.sourceDescription : c.label,
        savedAt: str(c.savedAt) ? c.savedAt : new Date().toLocaleDateString('nb-NO'),
        ...(doctype.length ? { doctype } : {}),
        ...(parents.length ? { parents } : {}),
        ...(OPS.includes(c.op as MapOp) ? { op: c.op as MapOp } : {}),
        ...(str(c.origin) ? { origin: c.origin } : {}),
      },
    ];
  });
  const families = (Array.isArray(b.families) ? b.families : []).flatMap((f): CorpusFamily[] => {
    if (!obj(f) || !str(f.id) || !str(f.label)) return [];
    return [
      {
        id: f.id,
        label: f.label,
        members: strings(f.members),
        createdAt: str(f.createdAt) ? f.createdAt : new Date().toISOString(),
        ...(FAMILY_OPS.includes(f.op as NonNullable<CorpusFamily['op']>) ? { op: f.op as CorpusFamily['op'] } : {}),
        ...(str(f.parent) ? { parent: f.parent } : {}),
        ...(f.expanded === true ? { expanded: true } : {}),
      },
    ];
  });
  if (corpora.length === 0) throw new BundleError('not-a-bundle');
  const places = obj(b.places) ? b.places : {};
  return { ...makeCorpusBundle(corpora, families, { x: numbers(places.x), y: numbers(places.y) }) };
}

export interface BundleMerge {
  /** What to add, with ids that fit in with what is there. */
  corpora: BundledCorpus[];
  families: CorpusFamily[];
  places: BundlePlaces;
  /** How many corpora in the bundle were there already (the same token). */
  known: number;
}

const newCorpusId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

/**
 * What a bundle adds to the corpora and families at hand. A corpus with a known token is the one
 * already there, under its own name; a new one with a taken name gets a number. Ids stay unless
 * another corpus has them, and parents and members follow. A family that is there already (the same
 * name and members) is not added again.
 */
export function mergeCorpusBundle(b: CorpusBundle, have: BundledCorpus[], haveFamilies: CorpusFamily[]): BundleMerge {
  const byToken = new Map(have.map((c) => [c.corpusToken, c.id]));
  const taken = new Set(have.map((c) => c.id));
  const names = new Set(have.map((c) => c.label));
  const idOf = new Map<string, string>();
  const fresh: BundledCorpus[] = [];
  let known = 0;
  for (const c of b.corpora) {
    const there = byToken.get(c.corpusToken);
    if (there) {
      idOf.set(c.id, there);
      known++;
      continue;
    }
    const id = taken.has(c.id) || c.id === 'one' ? newCorpusId() : c.id;
    let label = c.label;
    for (let n = 2; names.has(label); n++) label = `${c.label} (${n})`;
    taken.add(id);
    names.add(label);
    byToken.set(c.corpusToken, id);
    idOf.set(c.id, id);
    fresh.push({ ...c, id, label });
  }
  // The whole collections and the ready-made corpora have the same ids everywhere.
  const here = (id: string) =>
    idOf.get(id) ?? (id.startsWith(WHOLE_COLLECTION_PREFIX) || id.startsWith(PRESET_ID_PREFIX) ? id : null);
  const mapped = (ids: string[]) => [...new Set(ids.map(here).filter((x): x is string => !!x))];
  const corpora = fresh.map((c) => {
    const { parents, ...rest } = c;
    const ps = mapped(parents ?? []).filter((p) => p !== c.id);
    return ps.length ? { ...rest, parents: ps } : rest;
  });

  const same = (a: CorpusFamily, label: string, members: string[]) =>
    a.label === label && a.members.length === members.length && members.every((m) => a.members.includes(m));
  const famTaken = new Set(haveFamilies.map((f) => f.id));
  const families: CorpusFamily[] = [];
  for (const f of b.families) {
    const members = mapped(f.members);
    if (members.length === 0 || [...haveFamilies, ...families].some((x) => same(x, f.label, members))) continue;
    const id = famTaken.has(f.id) || !f.id.startsWith(FAMILY_PREFIX) ? newFamilyId() : f.id;
    famTaken.add(id);
    idOf.set(f.id, id);
    const { parent, ...rest } = f;
    const p = parent ? here(parent) : null;
    families.push({ ...rest, id, members, ...(p ? { parent: p } : {}) });
  }

  // Only what is new gets a place; the reader's own cards stay where they are.
  const added = new Set([...corpora.map((c) => c.id), ...families.map((f) => f.id)]);
  const placed = (m: Record<string, number>) =>
    Object.fromEntries(
      Object.entries(m).flatMap(([id, at]) => {
        const to = idOf.get(id);
        return to && added.has(to) ? [[to, at]] : [];
      })
    );
  return { corpora, families, places: { x: placed(b.places.x), y: placed(b.places.y) }, known };
}
