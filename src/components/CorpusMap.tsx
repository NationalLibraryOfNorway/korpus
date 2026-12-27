import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { buildCorpusRequest } from '../api';
import { useSeriesPalette } from '../chartTheme';
import { CompareCorpus, MAX_COMPARE, MergeOp, WHOLE_COLLECTION_PREFIX, mergeDoctype, mergeQuery } from '../compare';
import { CorpusFamily, FAMILY_PREFIX } from '../corpusFamilies';
import type { BundlePlaces } from '../corpusBundle';
import { CORPUS_BUNDLE_FILE_ACCEPT } from '../corpusUpload';
import { UiLang, UiStrings } from '../i18n';
import { CorpusFlower, Ghost } from './CorpusFlower';
import { FamilyFlower } from './FamilyFlower';
import { DedupBox, GatherBox, PEPTIDES, PeptideIcon, PeptideId, PeptideStory, PeriodBox, PressBox, peptideHint, peptideName } from './Peptides';
import { ViewTileSlot } from '../ViewTileSlot';
import { ToolPill } from '../PillMode';
import { DialogPanel } from './DialogPanel';

/**
 * Corpora as objects on a map: height is size (log scale, the whole collections at the top, small
 * corpora at the bottom), lines show what a corpus was made from. Drag one onto another to combine
 * them (∪, ∩, ∖) with a proportional Euler preview; click to search in it. Sideways place is free
 * and remembered. With many corpora the grid shows the same cards as equal rectangles in sorted rows.
 */

export interface MapNode {
  id: string;
  choice: CompareCorpus;
  /** Ids of the corpora this one was made from, when it was made on the map. */
  parents?: string[];
  op?: MapOp;
  /** How the corpus was made, when it carries a name of one's own. */
  origin?: string;
  /** A saved corpus (or the one in use) can be given a name of one's own. */
  renamable?: boolean;
  /** A saved corpus can be removed from My corpora. */
  removable?: boolean;
}

/** A named choice of which corpora stand on the map. */
interface MapView {
  id: string;
  name: string;
  ids: string[];
}

/** `minus` is the first parent without the second; `refine` is one parent cut by a metadata field. */
/** `dedup` is the parent with the same book only once (the dedup peptide); `period` is one span of its years. */
export type MapOp = MergeOp | 'refine' | 'dedup' | 'period' | 'press';

const POS_KEY = 'neo-dhlab-corpus-map-x';
/** Where a card was moved to inside its band (the power of ten of its size): 0 at the bottom line, 1 at the top. */
const BAND_POS_KEY = 'neo-dhlab-corpus-map-y';
/** The corpora on the map now (null: all), and the named views. */
const SHOWN_KEY = 'neo-dhlab-corpus-map-shown';
const VIEWS_KEY = 'neo-dhlab-corpus-map-views';
/** Corpora and families taken off the map with all made from them (they wait on the shelf). */
const HIDDEN_KEY = 'neo-dhlab-corpus-map-hidden';
/** Graph or grid, and how the grid is sorted. */
const LAYOUT_KEY = 'neo-dhlab-corpus-map-layout';
const SORT_KEY = 'neo-dhlab-corpus-map-sort';
type MapLayout = 'graph' | 'grid';
interface GridSort {
  by: 'name' | 'size';
  desc: boolean;
}
/** The grid's cells: a least and a greatest card width, the card height and the gaps, in pixels. */
const CELL = { min: 172, max: 240, height: 66, gap: 10, pad: 14 };
/** The least height a band of the scale can be squeezed to, in pixels. */
const MIN_BAND = 18;

function loadJson<T>(key: string, fallback: T): T {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? 'null');
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    // not remembered
  }
}
const HEIGHT = 560;
const PAD_Y = 44;
const PAD_LEFT = 64;

/** Puts the places of corpora read from a bundle among the remembered ones (before the map is opened). */
export function addMapPlaces(places: BundlePlaces) {
  saveJson(POS_KEY, { ...places.x, ...loadPositions(POS_KEY) });
  saveJson(BAND_POS_KEY, { ...places.y, ...loadPositions(BAND_POS_KEY) });
}

function loadPositions(key = POS_KEY): Record<string, number> {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? '{}');
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}

const OP_SYMBOL: Record<MapOp, string> = { or: '∪', and: '∩', minus: '∖', refine: '', dedup: '1', period: '⧖', press: '▤' };
/** The peptides among the drop targets (`data-map-node`): `peptide:<id>`. */
const PEPTIDE_PREFIX = 'peptide:';
const peptideOf = (target: string | null | undefined): PeptideId | null =>
  target?.startsWith(PEPTIDE_PREFIX) ? (target.slice(PEPTIDE_PREFIX.length) as PeptideId) : null;

const fmt = (n: number) => n.toLocaleString('nb-NO');

interface Pending {
  a: MapNode;
  b: MapNode;
  overlap: number | null;
  error?: string;
}

export const CorpusMap: React.FC<{
  t: UiStrings;
  baseUrl: string;
  nodes: MapNode[];
  activeId: string | null;
  onActivate: (node: MapNode) => void;
  /** Opens the corpus panel (builder, upload, saved corpora, comparison). */
  /** Opens the corpus builder (a /corpus query from metadata). */
  onBuild: () => void;
  /** Shares a corpus' token file; resolves to what to tell, if anything. */
  onShare: (n: MapNode) => Promise<string | null>;
  onDownload: (n: MapNode) => void;
  /** Back to the view the map was opened from, without picking a corpus. */
  onBack?: () => void;
  /** Downloads the corpora and families as one file (all, or the given ones); returns what to tell. */
  onExport: (places: BundlePlaces, only?: { corpora: Set<string>; families: Set<string> }) => string;
  /** Reads such a file in; returns what to tell, and where the new cards stood. */
  onImport: (file: File) => Promise<{ note: string; places: BundlePlaces }>;
  /** Told when the map opens (a file read in from the search field). */
  firstNote?: string | null;
  /** Gives a corpus a name of one's own. */
  onRename: (node: MapNode, label: string) => void;
  onRemove: (node: MapNode) => void;
  /** How many corpora My corpora holds now, and how many it keeps. */
  savedCount: number;
  savedMax: number;
  /** Interface language, for names kept in data (the newspaper peptide's groups). */
  lang: UiLang;
  /** Collections of corpora, drawn as angular cards above their members. */
  families: CorpusFamily[];
  onFamilyCreate: (f: Omit<CorpusFamily, 'id' | 'createdAt'>) => string;
  onFamilyChange: (id: string, patch: Partial<Pick<CorpusFamily, 'label' | 'members' | 'expanded'>>) => void;
  onFamilyDissolve: (id: string) => void;
  /** Compares the given corpora (a family or a pick) in the trend view. */
  onFamilyCompare: (ids: string[]) => void;
  /** Saves a corpus made on the map; it shows up as a new node. Returns its id. */
  onCreate: (c: {
    label: string;
    corpusToken: string;
    size: number;
    doctype: string[];
    parents: string[];
    op: MapOp;
  }) => string;
}> = ({
  t,
  baseUrl,
  nodes: allNodes,
  activeId,
  onActivate,
  onBuild,
  onShare,
  onDownload,
  onBack,
  onExport,
  onImport,
  firstNote,
  onRename,
  onRemove,
  savedCount,
  savedMax,
  lang,
  families,
  onFamilyCreate,
  onFamilyChange,
  onFamilyDissolve,
  onFamilyCompare,
  onCreate,
}) => {
  const palette = useSeriesPalette();

  // ---------- View: which corpora stand on the map ----------
  const [shown, setShown] = useState<string[] | null>(() => loadJson<string[] | null>(SHOWN_KEY, null));
  const [views, setViews] = useState<MapView[]>(() => loadJson<MapView[]>(VIEWS_KEY, []));
  const [viewId, setViewId] = useState<string | null>(() => loadJson<string | null>(`${VIEWS_KEY}-active`, null));
  const [viewOpen, setViewOpen] = useState(false);
  const [viewFilter, setViewFilter] = useState('');
  const [viewName, setViewName] = useState('');
  const updateShown = (next: string[] | null) => {
    setShown(next);
    saveJson(SHOWN_KEY, next);
    // Editing while a named view is chosen changes that view.
    if (viewId && next) {
      setViews((prev) => {
        const v = prev.map((x) => (x.id === viewId ? { ...x, ids: next } : x));
        saveJson(VIEWS_KEY, v);
        return v;
      });
    }
  };
  const pickView = (id: string | null) => {
    setViewId(id);
    saveJson(`${VIEWS_KEY}-active`, id);
    const v = views.find((x) => x.id === id);
    setShown(v ? v.ids : null);
    saveJson(SHOWN_KEY, v ? v.ids : null);
  };
  const saveView = () => {
    const name = viewName.trim();
    if (!name) return;
    const id = `${Date.now()}`;
    const ids = shown ?? allNodes.map((n) => n.id);
    const v = [...views, { id, name, ids }];
    setViews(v);
    saveJson(VIEWS_KEY, v);
    setViewId(id);
    saveJson(`${VIEWS_KEY}-active`, id);
    setShown(ids);
    saveJson(SHOWN_KEY, ids);
    setViewName('');
  };
  const deleteView = (id: string) => {
    const v = views.filter((x) => x.id !== id);
    setViews(v);
    saveJson(VIEWS_KEY, v);
    if (viewId === id) pickView(null);
  };
  // Corpora made while a view is chosen join it.
  const knownIds = useRef<Set<string> | null>(null);
  useEffect(() => {
    const ids = allNodes.map((n) => n.id);
    if (knownIds.current && shown) {
      const fresh = ids.filter((id) => !knownIds.current!.has(id) && !shown.includes(id));
      if (fresh.length) updateShown([...shown, ...fresh]);
    }
    knownIds.current = new Set(ids);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allNodes]);
  // The whole collections and the corpus in use stand on the map whatever the view, unless hidden.
  const alwaysShown = (n: MapNode) => n.id.startsWith(WHOLE_COLLECTION_PREFIX) || n.id === activeId;

  // ---------- Hidden: a corpus or family on the shelf, with everything made from it ----------
  const [hiddenRoots, setHiddenRoots] = useState<string[]>(() => loadJson<string[]>(HIDDEN_KEY, []));
  const setHidden = (next: string[]) => {
    setHiddenRoots(next);
    saveJson(HIDDEN_KEY, next);
  };
  /** What hangs under what: corpora under their parents, a family under the corpus it split, parts under their family. */
  const children = useMemo(() => {
    const out = new Map<string, string[]>();
    const add = (from: string, to: string) => out.set(from, [...(out.get(from) ?? []), to]);
    const byId = new Map(allNodes.map((n) => [n.id, n]));
    // A corpus made from nothing on the map lies inside its whole collection, so hiding «all books» clears the books.
    const underWhole = (doctype: string[] | undefined, id: string) => {
      for (const d of doctype ?? []) add(`${WHOLE_COLLECTION_PREFIX}${d}`, id);
    };
    for (const n of allNodes) {
      if (n.id.startsWith(WHOLE_COLLECTION_PREFIX)) continue;
      const ps = (n.parents ?? []).filter((p) => byId.has(p));
      if (ps.length) ps.forEach((p) => add(p, n.id));
      else underWhole(n.choice.doctype, n.id);
    }
    for (const f of families) {
      if (f.parent && byId.has(f.parent)) add(f.parent, f.id);
      else underWhole(byId.get(f.members[0] ?? '')?.choice.doctype, f.id);
      for (const m of f.members) add(f.id, m);
    }
    return out;
  }, [allNodes, families]);
  const below = (roots: string[]) => {
    const seen = new Set<string>();
    const stack = [...roots];
    while (stack.length) {
      const id = stack.pop()!;
      for (const c of children.get(id) ?? []) if (!seen.has(c)) {
        seen.add(c);
        stack.push(c);
      }
    }
    return seen;
  };
  // Off the map: the hidden roots and all under them, and the parts of a family that is gathered.
  const offMap = useMemo(() => {
    const out = below(hiddenRoots);
    for (const r of hiddenRoots) out.add(r);
    const gathered = families.filter((f) => !f.expanded && !out.has(f.id)).map((f) => f.id);
    for (const id of below(gathered)) out.add(id);
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hiddenRoots, families, children]);
  const hide = (id: string) => {
    if (!hiddenRoots.includes(id)) setHidden([...hiddenRoots.filter((r) => !below([id]).has(r)), id]);
  };

  // ---------- Focus: a short look at one node with what it was made from and what was made from it ----------
  // Not stored and not on the shelf: «Vis alt» (or Escape) gives the whole map back (Lars 2026-12-24).
  const [focusId, setFocusId] = useState<string | null>(null);
  const focusAlive = focusId != null && (allNodes.some((n) => n.id === focusId) || families.some((f) => f.id === focusId));
  const focusSet = useMemo(() => {
    if (!focusId || !focusAlive) return null;
    const set = below([focusId]);
    set.add(focusId);
    const parentsOf = new Map<string, string[]>();
    for (const [p, cs] of children) for (const c of cs) parentsOf.set(c, [...(parentsOf.get(c) ?? []), p]);
    const stack = [focusId];
    while (stack.length) {
      for (const p of parentsOf.get(stack.pop()!) ?? []) if (!set.has(p)) {
        set.add(p);
        stack.push(p);
      }
    }
    return set;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusId, focusAlive, children]);
  const focusLabel = focusSet
    ? allNodes.find((n) => n.id === focusId)?.choice.label ?? families.find((f) => f.id === focusId)?.label ?? ''
    : '';

  useEffect(() => {
    if (!focusSet) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (document.querySelector('.corpus-flower, .dialog-panel')) return;
      setFocusId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusSet]);

  const nodes = useMemo(
    () =>
      allNodes.filter(
        (n) =>
          !offMap.has(n.id) &&
          (!focusSet || focusSet.has(n.id)) &&
          (alwaysShown(n) || !shown || shown.includes(n.id))
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allNodes, shown, activeId, offMap, focusSet]
  );
  const hiddenCount = shown ? allNodes.filter((n) => !alwaysShown(n) && !shown.includes(n.id)).length : 0;
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(800);
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(320, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const [stored, setStored] = useState<Record<string, number>>(() => loadPositions());
  // A card can be moved up and down inside its band, so crowded cards get room; the band still says its size.
  const [bandStored, setBandStored] = useState<Record<string, number>>(() => loadPositions(BAND_POS_KEY));
  const saveBandPos = (next: Record<string, number>) => {
    setBandStored(next);
    try {
      localStorage.setItem(BAND_POS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };
  const savePos = (id: string, x: number) => {
    setStored((prev) => {
      const next = { ...prev, [id]: x };
      try {
        localStorage.setItem(POS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const byId = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const allById = useMemo(() => new Map(allNodes.map((n) => [n.id, n])), [allNodes]);

  // Families with at least one member on the map; the size is the sum of the members' sizes.
  const famNodes = useMemo(
    () =>
      families
        .map((f) => {
          const members = f.members.filter((id) => allById.has(id));
          const size = members.reduce((a, id) => a + allById.get(id)!.choice.corpus.size, 0);
          return { family: f, members, shownMembers: f.expanded ? members.filter((id) => byId.has(id)) : [], size };
        })
        .filter(
          (x) =>
            x.members.length > 0 &&
            !offMap.has(x.family.id) &&
            (!x.family.parent || !offMap.has(x.family.parent)) &&
            (!focusSet || focusSet.has(x.family.id))
        ),
    [families, allById, byId, offMap, focusSet]
  );
  type FamNode = (typeof famNodes)[number];
  const famById = useMemo(() => new Map(famNodes.map((x) => [x.family.id, x])), [famNodes]);

  // ---------- Grid: the same cards as equal rectangles in sorted rows, for finding a corpus among many ----------
  const [layout, setLayout] = useState<MapLayout>(() => (loadJson<string>(LAYOUT_KEY, 'graph') === 'grid' ? 'grid' : 'graph'));
  const grid = layout === 'grid';
  const [sort, setSort] = useState<GridSort>(() => loadJson<GridSort>(SORT_KEY, { by: 'name', desc: false }));
  const pickLayout = (next: MapLayout) => {
    if (next === layout) return;
    setLayout(next);
    saveJson(LAYOUT_KEY, next);
    setFlowerId(null);
    setGhost(null);
    setHoverId(null);
  };
  /** A new key starts the natural way (A first, largest first); the same key again turns the order. */
  const pickSort = (by: GridSort['by']) => {
    const next = sort.by === by ? { by, desc: !sort.desc } : { by, desc: by === 'size' };
    setSort(next);
    saveJson(SORT_KEY, next);
    setFlowerId(null);
    setGhost(null);
  };
  const cells = useMemo(() => {
    const avail = width - 2 * CELL.pad;
    const cols = Math.max(2, Math.floor((avail + CELL.gap) / (CELL.min + CELL.gap)));
    const w = Math.min(CELL.max, (avail - (cols - 1) * CELL.gap) / cols);
    const pos = new Map<string, { x: number; y: number }>();
    if (!grid) return { pos, w, height: HEIGHT, parts: new Set<string>() };
    const whole = (id: string) => id.startsWith(WHOLE_COLLECTION_PREFIX);
    // The parts of an open family follow it in the family's own order (periods: by time), whatever the sorting.
    const parts = new Set(famNodes.flatMap((x) => x.shownMembers));
    const items = [
      ...nodes.filter((n) => !whole(n.id) && !parts.has(n.id)).map((n) => ({ id: n.id, label: n.choice.label, size: n.choice.corpus.size, then: [] as string[] })),
      ...famNodes.map((x) => ({ id: x.family.id, label: x.family.label, size: x.size, then: x.shownMembers })),
    ];
    const byName = (a: { label: string }, b: { label: string }) => a.label.localeCompare(b.label, 'nb', { numeric: true });
    items.sort((a, b) => {
      const d = sort.by === 'name' ? byName(a, b) : a.size - b.size;
      return (sort.desc ? -d : d) || byName(a, b);
    });
    // The whole collections stand first; a corpus in two open families stands after the first of them.
    const order = new Set([...nodes.filter((n) => whole(n.id)).map((n) => n.id), ...items.flatMap((it) => [it.id, ...it.then])]);
    let i = 0;
    for (const id of order) {
      pos.set(id, {
        x: CELL.pad + (i % cols) * (w + CELL.gap) + w / 2,
        y: CELL.pad + Math.floor(i / cols) * (CELL.height + CELL.gap) + CELL.height / 2,
      });
      i++;
    }
    // Room under the last row for a long name that opens on hover.
    const height = Math.ceil(order.size / cols) * (CELL.height + CELL.gap) + 2 * CELL.pad + 40;
    return { pos, w, height: Math.max(HEIGHT - 2, height), parts };
  }, [grid, nodes, famNodes, width, sort]);

  // The grid scrolls inside the map; the flower lies over it, at the card's place in the window of the map.
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const scrollNow = () => (grid ? scrollRef.current?.scrollTop ?? 0 : 0);

  // There are no lines in the grid: pointing at a card lights up what it was made from and what was made from it.
  const [hoverId, setHoverId] = useState<string | null>(null);
  const related = useMemo(() => {
    const out = new Set<string>();
    if (!grid || !hoverId) return out;
    const up = new Map<string, string[]>();
    const down = new Map<string, string[]>();
    const link = (from: string, to: string) => {
      up.set(to, [...(up.get(to) ?? []), from]);
      down.set(from, [...(down.get(from) ?? []), to]);
    };
    for (const n of allNodes) for (const p of n.parents ?? []) link(p, n.id);
    for (const f of families) {
      if (f.parent) link(f.parent, f.id);
      for (const m of f.members) link(f.id, m);
    }
    for (const dir of [up, down]) {
      const stack = [hoverId];
      while (stack.length) {
        for (const id of dir.get(stack.pop()!) ?? []) if (!out.has(id)) {
          out.add(id);
          stack.push(id);
        }
      }
    }
    out.delete(hoverId);
    return out;
  }, [grid, hoverId, allNodes, families]);

  // Vertical scale: log10 of the size, from the largest corpus down to the smallest.
  const sizes = [...nodes.map((n) => Math.max(1, n.choice.corpus.size)), ...famNodes.map((x) => Math.max(1, x.size))];
  const logMax = Math.ceil(Math.log10(Math.max(10, ...sizes)) * 2) / 2;
  const logMin = Math.min(Math.floor(Math.log10(Math.min(...sizes, 1e9))), logMax - 1);
  // The scale is made of bands, one per power of ten; a band can be stretched for a while by
  // dragging the line between two bands, so crowded sizes get room. Not remembered.
  const [weights, setWeights] = useState<Record<number, number>>({});
  const bands = useMemo(() => {
    const out: { lo: number; hi: number; key: number }[] = [];
    for (let lo = logMin; lo < logMax - 1e-9; ) {
      const hi = Math.min(logMax, Math.floor(lo + 1e-9) + 1);
      out.push({ lo, hi, key: Math.floor(lo + 1e-9) });
      lo = hi;
    }
    return out;
  }, [logMin, logMax]);
  const bandPx = useMemo(() => {
    const w = bands.map((b) => (b.hi - b.lo) * (weights[b.key] ?? 1));
    const sum = w.reduce((a, b) => a + b, 0) || 1;
    return w.map((x) => (x / sum) * (HEIGHT - 2 * PAD_Y));
  }, [bands, weights]);
  const yOf = useCallback(
    (size: number) => {
      const l = Math.min(logMax, Math.max(logMin, Math.log10(Math.max(1, size))));
      // From the top: the largest band first.
      let y = PAD_Y;
      for (let i = bands.length - 1; i >= 0; i--) {
        const b = bands[i];
        if (l >= b.lo) return y + ((b.hi - l) / (b.hi - b.lo)) * bandPx[i];
        y += bandPx[i];
      }
      return HEIGHT - PAD_Y;
    },
    [logMax, logMin, bands, bandPx]
  );
  const stretched = Object.keys(weights).length > 0;
  /** The height of a card: by its size, or where it was put inside its band. */
  const cardY = (id: string, size: number) => {
    const f = bandStored[id];
    if (f == null) return yOf(size);
    const e = Math.floor(Math.log10(Math.max(1, size)));
    return yOf(10 ** Math.min(logMax, Math.max(logMin, e + f)));
  };
  /** The log size at a height on the map (the inverse of yOf). */
  const logAt = (y: number) => {
    let top = PAD_Y;
    for (let i = bands.length - 1; i >= 0; i--) {
      const b = bands[i];
      if (y <= top + bandPx[i]) return b.hi - ((y - top) / (bandPx[i] || 1)) * (b.hi - b.lo);
      top += bandPx[i];
    }
    return logMin;
  };
  /** A card dropped on empty map keeps the height it was dropped at, held inside its own band. */
  const dropInBand = (id: string, size: number, y: number) => {
    const e = Math.floor(Math.log10(Math.max(1, size)));
    const lo = Math.max(e, logMin);
    const hi = Math.min(e + 1, logMax);
    const l = Math.min(hi - 0.02, Math.max(lo + 0.02, logAt(y)));
    saveBandPos({ ...bandStored, [id]: l - e });
  };
  /** Drags the line at 10^e: the band above it and the band below share the change. */
  const bandDrag = useRef<{ e: number; y: number; above: number; below: number } | null>(null);
  const onBandDown = (e: React.PointerEvent, exp: number) => {
    const iAbove = bands.findIndex((b) => b.key === exp);
    const iBelow = bands.findIndex((b) => b.key === exp - 1);
    if (iAbove < 0 || iBelow < 0) return;
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    bandDrag.current = { e: exp, y: e.clientY, above: bandPx[iAbove], below: bandPx[iBelow] };
  };
  const onBandMove = (e: React.PointerEvent) => {
    const d = bandDrag.current;
    if (!d) return;
    // Down: the band above grows, the one below shrinks.
    const dy = Math.max(MIN_BAND - d.above, Math.min(d.below - MIN_BAND, e.clientY - d.y));
    const iAbove = bands.findIndex((b) => b.key === d.e);
    const iBelow = bands.findIndex((b) => b.key === d.e - 1);
    const total = bandPx.reduce((a, b) => a + b, 0);
    // Weights per log unit, so the other bands keep their pixel heights.
    const wsum = bands.reduce((a, b) => a + (b.hi - b.lo) * (weights[b.key] ?? 1), 0);
    const perPx = wsum / total;
    const next = { ...weights };
    next[d.e] = ((d.above + dy) * perPx) / (bands[iAbove].hi - bands[iAbove].lo);
    next[d.e - 1] = ((d.below - dy) * perPx) / (bands[iBelow].hi - bands[iBelow].lo);
    setWeights(next);
  };
  const onBandUp = (e: React.PointerEvent) => {
    bandDrag.current = null;
    (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
  };

  // Sideways: the stored place; else under the parents, else under the own collection, spread out.
  const xFrac = useMemo(() => {
    const out = new Map<string, number>();
    const wholes = nodes.filter((n) => n.id.startsWith(WHOLE_COLLECTION_PREFIX));
    wholes.forEach((n, i) => out.set(n.id, stored[n.id] ?? (i + 1) / (wholes.length + 1)));
    const home = (n: MapNode) => {
      const ws = n.choice.doctype.map((d) => out.get(`${WHOLE_COLLECTION_PREFIX}${d}`)).filter((x): x is number => x != null);
      return ws.length ? ws.reduce((a, b) => a + b, 0) / ws.length : 0.5;
    };
    const spread = new Map<string, number>();
    // The parts of a corpus split into a family sit under the family card, which stands beside the corpus.
    const splitFrom = new Map<string, string>();
    for (const x of famNodes) if (x.family.parent) for (const id of x.shownMembers) splitFrom.set(id, x.family.parent);
    const pending = nodes.filter((n) => !out.has(n.id));
    // Parents first, so children can sit under them.
    for (let pass = 0; pass < 4 && pending.length; pass++) {
      for (let i = pending.length - 1; i >= 0; i--) {
        const n = pending[i];
        const ps = (n.parents ?? []).filter((p) => byId.has(p));
        if (ps.some((p) => !out.has(p)) && pass < 3) continue;
        let x = stored[n.id];
        if (x == null) {
          const via = splitFrom.get(n.id);
          const base =
            via && out.has(via)
              ? Math.min(0.95, out.get(via)! + 0.1)
              : ps.length
                ? ps.reduce((a, p) => a + (out.get(p) ?? 0.5), 0) / ps.length
                : home(n);
          const key = ps.length ? ps.join('+') : n.choice.doctype.join('+');
          const k = spread.get(key) ?? 0;
          spread.set(key, k + 1);
          const step = 0.07 * Math.ceil(k / 2) * (k % 2 ? 1 : -1);
          x = base + (ps.length ? step : step || 0);
        }
        out.set(n.id, Math.min(0.95, Math.max(0.05, x)));
        pending.splice(i, 1);
      }
    }
    // A family split from a corpus stands beside it (they are the same size); else above the middle of its members.
    for (const x of famNodes) {
      const parent = x.family.parent ? out.get(x.family.parent) : undefined;
      const xs = x.shownMembers.map((id) => out.get(id) ?? 0.5);
      const seed = parent != null ? Math.min(0.95, parent + 0.1) : xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0.5;
      out.set(x.family.id, stored[x.family.id] ?? seed);
    }
    return out;
  }, [nodes, stored, byId, famNodes]);

  const plotW = width - PAD_LEFT - 16;
  const xOf = (frac: number) => PAD_LEFT + frac * plotW;

  // Cards at about the same height push each other sideways until they no longer overlap.
  // Cards the user has placed move least.
  const xPx = useMemo(() => {
    if (grid) return new Map<string, number>();
    const items = [
      ...nodes.map((n) => ({ id: n.id, size: n.choice.corpus.size, label: n.choice.label })),
      ...famNodes.map((x) => ({ id: x.family.id, size: x.size, label: x.family.label, firm: true })),
    ].map((n) => ({
      id: n.id,
      x: xOf(xFrac.get(n.id) ?? 0.5),
      y: cardY(n.id, n.size),
      w: Math.min(176, Math.max(n.label.length, 9) * 6.6 + 30),
      // Families keep their place beside their corpus; the cards around them make room.
      give: stored[n.id] != null || ('firm' in n && n.firm) ? 0.15 : 1,
    }));
    for (let iter = 0; iter < 60; iter++) {
      let moved = false;
      for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
          const a = items[i];
          const b = items[j];
          if (Math.abs(a.y - b.y) >= 46) continue;
          const need = (a.w + b.w) / 2 + 8 - Math.abs(a.x - b.x);
          if (need <= 0) continue;
          moved = true;
          const dir = a.x < b.x || (a.x === b.x && i < j) ? -1 : 1;
          const total = a.give + b.give;
          a.x += (dir * need * a.give) / total;
          b.x -= (dir * need * b.give) / total;
        }
      }
      for (const it of items) it.x = Math.min(width - 8 - it.w / 2, Math.max(PAD_LEFT + it.w / 2, it.x));
      if (!moved) break;
    }
    return new Map(items.map((it) => [it.id, it.x]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes, famNodes, xFrac, stored, bandStored, width, logMin, logMax, weights, grid]);

  /** Where a card stands at rest: in its cell in the grid, else by its size and sideways place. */
  const restPos = (id: string, size: number) =>
    (grid ? cells.pos.get(id) : null) ?? { x: xPx.get(id) ?? 0, y: cardY(id, size) };

  // ---------- Drag ----------
  const [drag, setDrag] = useState<{ id: string; x: number; y: number; target: string | null } | null>(null);
  const dragRef = useRef<{ id: string; sx: number; sy: number; moved: boolean; ox: number; oy: number } | null>(null);

  /** Cards last pressed lie on top of the others, the latest highest. */
  const [front, setFront] = useState<string[]>([]);
  const raise = (id: string) => setFront((prev) => [...prev.filter((x) => x !== id), id].slice(-4));
  const onPointerDown = (e: React.PointerEvent, id: string, size: number) => {
    if (e.button !== 0) return;
    raise(id);
    const rect = wrapRef.current!.getBoundingClientRect();
    const rest = restPos(id, size);
    setHoverId(null);
    dragRef.current = {
      id,
      sx: e.clientX,
      sy: e.clientY,
      moved: false,
      ox: rest.x - (e.clientX - rect.left),
      oy: rest.y - (e.clientY - rect.top + scrollNow()),
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return;
    d.moved = true;
    const rect = wrapRef.current!.getBoundingClientRect();
    if (grid && scrollRef.current) {
      // Near the top or bottom edge the grid scrolls along, so a card can reach one out of sight.
      const y = e.clientY - rect.top;
      if (y < 36) scrollRef.current.scrollTop -= 14;
      else if (y > HEIGHT - 36) scrollRef.current.scrollTop += 14;
    }
    const el = e.currentTarget as HTMLElement;
    el.style.pointerEvents = 'none';
    const under = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-map-node]');
    el.style.pointerEvents = '';
    const target = under?.dataset.mapNode && under.dataset.mapNode !== d.id ? under.dataset.mapNode : null;
    setDrag({ id: d.id, x: e.clientX - rect.left + d.ox, y: e.clientY - rect.top + scrollNow() + d.oy, target });
  };
  const onPointerUp = (e: React.PointerEvent, n: MapNode) => {
    const d = dragRef.current;
    dragRef.current = null;
    (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
    if (!d) return;
    if (!d.moved) {
      setFlowerId((cur) => (cur === n.id ? null : n.id));
      setGhost(null);
      return;
    }
    const cur = drag;
    setDrag(null);
    if (cur?.target?.startsWith(FAMILY_PREFIX)) {
      // A corpus dropped on a family joins it.
      const f = famById.get(cur.target);
      if (f && !f.family.members.includes(n.id)) {
        onFamilyChange(f.family.id, { members: [...f.family.members, n.id] });
        setNote(t.familyJoined(n.choice.label, f.family.label));
      }
    } else if (peptideOf(cur?.target)) {
      openPeptide(peptideOf(cur?.target)!, n);
    } else if (cur?.target) {
      const b = byId.get(cur.target);
      if (b) void startCombine(n, b);
    } else if (cur && !grid) {
      savePos(n.id, Math.min(0.97, Math.max(0.03, (cur.x - PAD_LEFT) / plotW)));
      dropInBand(n.id, n.choice.corpus.size, cur.y);
    }
  };

  /** A family card: a click opens its flower, a drag moves it. */
  const onFamilyUp = (e: React.PointerEvent, x: FamNode) => {
    const d = dragRef.current;
    dragRef.current = null;
    (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
    if (!d) return;
    const cur = drag;
    setDrag(null);
    if (!d.moved) {
      setFlowerId((v) => (v === x.family.id ? null : x.family.id));
      setGhost(null);
      return;
    }
    if (cur && !cur.target && !grid) {
      savePos(x.family.id, Math.min(0.97, Math.max(0.03, (cur.x - PAD_LEFT) / plotW)));
      dropInBand(x.family.id, x.size, cur.y);
    }
  };

  // ---------- Gather: the peptide that meets several corpora in turn and makes them a family ----------
  /** The corpora the gather peptide holds; null while it is out. */
  const [gather, setGather] = useState<string[] | null>(null);
  const [gatherOpen, setGatherOpen] = useState(false);
  const gathered = (gather ?? []).filter((id) => byId.has(id));
  /** A meeting with a corpus: in if it was out, out if it was in. */
  const toggleGather = (n: MapNode) => {
    const had = gather?.includes(n.id) ?? false;
    setGather((prev) => {
      const l = prev ?? [];
      return l.includes(n.id) ? l.filter((x) => x !== n.id) : [...l, n.id];
    });
    setNote(had ? t.gatherOut(n.choice.label) : t.gatherIn(n.choice.label, gathered.length + 1));
  };
  const gatherOff = () => {
    setGather(null);
    setGatherOpen(false);
  };

  // ---------- Combine ----------
  const [pending, setPending] = useState<Pending | null>(null);
  const [opChoice, setOpChoice] = useState<{ op: MergeOp; flip: boolean } | null>(null);
  const [flowerId, setFlowerId] = useState<string | null>(null);
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(firstNote ?? null);
  useEffect(() => {
    if (!firstNote) return;
    setNote(firstNote);
    setStored(loadPositions());
    setBandStored(loadPositions(BAND_POS_KEY));
  }, [firstNote]);

  // ---------- Corpus bundle ----------
  const bundleRef = useRef<HTMLInputElement>(null);
  const [reading, setReading] = useState(false);
  /** What stands on the map now, with the parts of its families whether they are shown or gathered. */
  const onMap = useMemo(() => {
    const corpora = new Set(nodes.filter((n) => n.removable).map((n) => n.id));
    for (const x of famNodes) for (const id of x.members) if (allById.get(id)?.removable) corpora.add(id);
    return { corpora, families: new Set(famNodes.map((x) => x.family.id)) };
  }, [nodes, famNodes, allById]);
  const readBundle = async (file: File) => {
    setReading(true);
    setNote(null);
    try {
      const r = await onImport(file);
      addMapPlaces(r.places);
      setStored(loadPositions());
      setBandStored(loadPositions(BAND_POS_KEY));
      setNote(r.note);
    } catch (err) {
      setNote(err instanceof Error ? err.message : String(err));
    } finally {
      setReading(false);
      if (bundleRef.current) bundleRef.current.value = '';
    }
  };

  // ---------- Peptides ----------
  /** The peptide dialog open, and the corpus it works on. */
  const [pepBox, setPepBox] = useState<{ kind: PeptideId; id: string } | null>(null);
  const [story, setStory] = useState<PeptideId | null>(null);
  const openPeptide = (kind: PeptideId, n: MapNode) => {
    if (kind === 'gather') {
      toggleGather(n);
      return;
    }
    setFlowerId(null);
    setGhost(null);
    setPending(null);
    setStory(null);
    setNote(null);
    setPepBox({ kind, id: n.id });
  };
  /** A peptide dragged onto a card: which one, where it is (in the window), and the card under it. */
  const [pepDrag, setPepDrag] = useState<{ kind: PeptideId; x: number; y: number; target: string | null } | null>(null);
  const pepRef = useRef<{ kind: PeptideId; sx: number; sy: number; moved: boolean } | null>(null);
  const onPepDown = (e: React.PointerEvent, kind: PeptideId) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    pepRef.current = { kind, sx: e.clientX, sy: e.clientY, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPepMove = (e: React.PointerEvent) => {
    const d = pepRef.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return;
    d.moved = true;
    const el = e.currentTarget as HTMLElement;
    el.style.pointerEvents = 'none';
    const under = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-map-node]');
    el.style.pointerEvents = '';
    const id = under?.dataset.mapNode;
    setPepDrag({ kind: d.kind, x: e.clientX, y: e.clientY, target: id && byId.has(id) ? id : null });
  };
  const onPepUp = (e: React.PointerEvent) => {
    const d = pepRef.current;
    pepRef.current = null;
    (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
    const cur = pepDrag;
    setPepDrag(null);
    if (!d) return;
    if (!d.moved) {
      // A gather peptide that holds corpora opens its own box; otherwise a click tells what the peptide does.
      if (d.kind === 'gather' && gathered.length > 0) {
        setStory(null);
        setGatherOpen((v) => !v);
      } else setStory((v) => (v === d.kind ? null : d.kind));
      return;
    }
    const n = cur?.target ? byId.get(cur.target) : null;
    if (n) openPeptide(d.kind, n);
  };

  const startCombine = async (a: MapNode, b: MapNode) => {
    setFlowerId(null);
    setGhost(null);
    setPending({ a, b, overlap: null });
    setOpChoice(null);
    setNote(null);
    try {
      const { data } = await buildCorpusRequest(baseUrl, { query: mergeQuery('and', [a.choice, b.choice]) });
      setPending((p) => (p && p.a.id === a.id && p.b.id === b.id ? { ...p, overlap: data.size } : p));
    } catch (err) {
      setPending((p) => (p ? { ...p, error: err instanceof Error ? err.message : String(err) } : p));
    }
  };

  const choose = (op: MergeOp, flip: boolean) => {
    if (!pending) return;
    const [first, second] = flip ? [pending.b, pending.a] : [pending.a, pending.b];
    setOpChoice({ op, flip });
    setName(`${first.choice.label} ${OP_SYMBOL[op]} ${second.choice.label}`);
  };

  const create = async () => {
    if (!pending || !opChoice) return;
    const [first, second] = opChoice.flip ? [pending.b, pending.a] : [pending.a, pending.b];
    const parts = [first.choice, second.choice];
    const doctype = mergeDoctype(opChoice.op, parts);
    setBusy(true);
    try {
      const { data } = await buildCorpusRequest(baseUrl, { query: mergeQuery(opChoice.op, parts) });
      if (data.size === 0) {
        setNote(t.corpusMapEmpty);
        return;
      }
      const label = name.trim() || `${first.choice.label} ${OP_SYMBOL[opChoice.op]} ${second.choice.label}`;
      onCreate({ label, corpusToken: data.corpusToken, size: data.size, doctype, parents: [first.id, second.id], op: opChoice.op });
      setNote(t.corpusMapCreated(label, data.size));
      setPending(null);
      setOpChoice(null);
    } catch (err) {
      setNote(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!pending) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPending(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pending]);

  // ---------- Drawing ----------
  const posAt = (id: string, size: number) =>
    drag?.id === id ? { x: drag.x, y: drag.y } : restPos(id, size);
  const posOf = (n: MapNode) => posAt(n.id, n.choice.corpus.size);
  const famPos = (x: FamNode) => posAt(x.family.id, x.size);

  type End = { x: number; y: number };
  const edges: { from: End; to: End; kind: 'made' | 'inside' | 'family'; lit?: boolean }[] = [];
  // A family split from a corpus stands between it and its parts: corpus → family → members.
  const viaFamily = new Set<string>();
  for (const x of famNodes) {
    const parent = x.family.parent ? byId.get(x.family.parent) : undefined;
    if (parent) {
      edges.push({ from: posOf(parent), to: famPos(x), kind: 'made' });
      for (const id of x.shownMembers) viaFamily.add(`${parent.id}>${id}`);
    }
    for (const id of x.shownMembers) {
      edges.push({ from: famPos(x), to: posOf(byId.get(id)!), kind: 'family', lit: flowerId === x.family.id });
    }
  }
  for (const n of nodes) {
    const ps = (n.parents ?? []).map((p) => byId.get(p)).filter((p): p is MapNode => !!p);
    if (ps.length) {
      ps.forEach((p) => !viaFamily.has(`${p.id}>${n.id}`) && edges.push({ from: posOf(p), to: posOf(n), kind: 'made' }));
    } else if (!n.id.startsWith(WHOLE_COLLECTION_PREFIX)) {
      // Everything else lies inside its whole collection.
      for (const d of n.choice.doctype) {
        const w = byId.get(`${WHOLE_COLLECTION_PREFIX}${d}`);
        if (w) edges.push({ from: posOf(w), to: posOf(n), kind: 'inside' });
      }
    }
  }

  const flowerNode = flowerId ? byId.get(flowerId) ?? null : null;
  const flowerFam = flowerId ? famById.get(flowerId) ?? null : null;
  /** The flower lies over the scrolling grid, so its place is counted from the top of the map. */
  const onScreen = (p: { x: number; y: number }) => (grid ? { x: p.x, y: p.y - scrollTop } : p);
  const flowerPos = flowerNode ? onScreen(posOf(flowerNode)) : null;
  // A flower that opens on a card half out of sight brings the whole card in first.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    const p = flowerId && grid ? cells.pos.get(flowerId) : null;
    if (!el || !p) return;
    const half = CELL.height / 2 + CELL.pad;
    if (p.y - half < el.scrollTop) el.scrollTop = p.y - half;
    else if (p.y + half > el.scrollTop + el.clientHeight) el.scrollTop = p.y + half - el.clientHeight;
    setScrollTop(el.scrollTop);
  }, [flowerId, grid, cells]);
  const onGridScroll = () => {
    const el = scrollRef.current;
    const p = flowerId ? cells.pos.get(flowerId) : null;
    if (!grid || !el || !p) return;
    if (p.y < el.scrollTop || p.y > el.scrollTop + el.clientHeight) {
      setFlowerId(null);
      setGhost(null);
    } else setScrollTop(el.scrollTop);
  };

  const ticks: number[] = [];
  for (let e = Math.ceil(logMin); e <= Math.floor(logMax); e++) ticks.push(e);

  const colorA = palette[0];
  const colorB = palette[2] ?? palette[1];

  return (
    <div className="corpus-map-panel">
      <div className="panel-head corpus-map-head">
        <ViewTileSlot />
        <div className="corpus-map-layout" role="group" aria-label={t.corpusMapLayout}>
          {(['graph', 'grid'] as const).map((l) => (
            <button key={l} type="button" className={layout === l ? 'btn-tiny chosen' : 'btn-tiny'} aria-pressed={layout === l} onClick={() => pickLayout(l)}>
              {l === 'graph' ? t.corpusMapGraph : t.corpusMapGrid}
            </button>
          ))}
        </div>
        {grid && (
          <div className="corpus-map-layout sort" role="group" aria-label={t.corpusMapSort}>
            {(['name', 'size'] as const).map((by) => {
              const on = sort.by === by;
              const name = by === 'name' ? t.corpusMapSortName : t.corpusMapSortSize;
              return (
                <button
                  key={by}
                  type="button"
                  className={on ? 'btn-tiny chosen' : 'btn-tiny'}
                  aria-pressed={on}
                  aria-label={on ? `${name}, ${sort.desc ? t.corpusMapSortDesc : t.corpusMapSortAsc}` : name}
                  title={on ? t.corpusMapSortTurn : undefined}
                  onClick={() => pickSort(by)}
                >
                  {name}
                  <span className="corpus-map-sort-arrow" aria-hidden="true">{on ? (sort.desc ? '↓' : '↑') : ''}</span>
                </button>
              );
            })}
          </div>
        )}
        {focusSet && (
          <div className="corpus-map-focus" role="status">
            <span className="muted">{t.corpusMapFocusOn(focusLabel)}</span>
            <button type="button" className="btn-tiny" onClick={() => setFocusId(null)}>
              {t.corpusMapShowAll}
            </button>
          </div>
        )}
      </div>
      {/* The map's options: the commands one needs now and then, and the hidden corpora. */}
      <ToolPill id="corpus-map-options" label={t.pillOptions}>
        <div className="corpus-map-actions">
          <button
            type="button"
            className="btn-tiny"
            aria-expanded={viewOpen}
            onClick={() => setViewOpen((v) => !v)}
          >
            {t.corpusMapView}
            {viewId ? `: ${views.find((v) => v.id === viewId)?.name ?? ''}` : hiddenCount ? ` (${t.corpusMapHidden(hiddenCount)})` : ''}
          </button>
          {!grid && stretched && (
            <button type="button" className="btn-tiny" onClick={() => setWeights({})}>
              {t.corpusMapResetScale}
            </button>
          )}
          {!grid && Object.keys(bandStored).length > 0 && (
            <button type="button" className="btn-tiny" onClick={() => saveBandPos({})}>
              {t.corpusMapResetHeights}
            </button>
          )}
          <button type="button" className="btn-tiny" onClick={onBuild}>
            {t.corpusMapBuild}
          </button>
          {onBack && (
            <button type="button" className="btn-tiny" onClick={onBack}>
              {t.corpusMapBack}
            </button>
          )}
        </div>
        <div className="corpus-map-shelf" role="group" aria-label={t.corpusBundle}>
          <span className="muted">{t.corpusBundle}</span>
          <button
            type="button"
            className="btn-tiny"
            title={t.corpusBundleHint}
            disabled={savedCount === 0}
            onClick={() => setNote(onExport({ x: stored, y: bandStored }))}
          >
            {t.corpusBundleAll(savedCount)}
          </button>
          {onMap.corpora.size > 0 && onMap.corpora.size < savedCount && (
            <button type="button" className="btn-tiny" title={t.corpusBundleHint} onClick={() => setNote(onExport({ x: stored, y: bandStored }, onMap))}>
              {t.corpusBundleShown(onMap.corpora.size)}
            </button>
          )}
          <button type="button" className="btn-tiny" title={t.corpusBundleImportHint} disabled={reading} onClick={() => bundleRef.current?.click()}>
            {reading ? t.readingBtn : t.corpusBundleImport}
          </button>
          <input
            ref={bundleRef}
            type="file"
            accept={CORPUS_BUNDLE_FILE_ACCEPT}
            hidden
            aria-label={t.corpusBundleImport}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void readBundle(f);
            }}
          />
        </div>
        <div className="corpus-map-shelf" role="group" aria-label={t.corpusMapShelf}>
          <span className="muted">{t.corpusMapShelf}</span>
          {hiddenRoots.length === 0 && <span className="muted">{t.corpusMapShelfEmpty}</span>}
          {hiddenRoots.map((id) => {
            const n = allById.get(id);
            const f = families.find((x) => x.id === id);
            const label = n?.choice.label ?? f?.label;
            if (!label) return null;
            const under = below([id]).size;
            return (
              <button
                key={id}
                type="button"
                className={f ? 'corpus-map-shelf-item family' : 'corpus-map-shelf-item'}
                title={t.corpusMapUnhide(label)}
                onClick={() => setHidden(hiddenRoots.filter((r) => r !== id))}
              >
                {label}
                {under > 0 && <span className="muted"> +{under}</span>}
              </button>
            );
          })}
        </div>
      </ToolPill>
      {viewOpen && (
        <DialogPanel
          title={t.corpusMapView}
          closeLabel={t.closeBtn}
          onClose={() => setViewOpen(false)}
          className="corpus-map-view-panel"
        >
          <div className="corpus-map-view-choices" role="group" aria-label={t.corpusMapViews}>
            <button
              type="button"
              className={viewId === null ? 'btn-tiny chosen' : 'btn-tiny'}
              aria-pressed={viewId === null}
              onClick={() => pickView(null)}
            >
              {t.corpusMapViewAll}
            </button>
            {views.map((v) => (
              <span key={v.id} className="corpus-map-view-chip">
                <button
                  type="button"
                  className={viewId === v.id ? 'btn-tiny chosen' : 'btn-tiny'}
                  aria-pressed={viewId === v.id}
                  onClick={() => pickView(v.id)}
                >
                  {v.name}
                </button>
                <button
                  type="button"
                  className="btn-tiny"
                  aria-label={t.corpusMapViewDelete(v.name)}
                  onClick={() => deleteView(v.id)}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="field-stack">
            <input
              type="search"
              value={viewFilter}
              placeholder={t.corpusMapViewFilter}
              aria-label={t.corpusMapViewFilter}
              onChange={(e) => setViewFilter(e.target.value)}
            />
          </div>
          <div className="corpus-map-view-tools">
            <button type="button" className="btn-tiny" onClick={() => updateShown(null)}>
              {t.corpusMapViewShowAll}
            </button>
            <button
              type="button"
              className="btn-tiny"
              onClick={() => updateShown(allNodes.filter(alwaysShown).map((n) => n.id))}
            >
              {t.corpusMapViewShowNone}
            </button>
          </div>
          <ul className="corpus-map-view-list">
            {allNodes
              .filter((n) => !n.id.startsWith(WHOLE_COLLECTION_PREFIX))
              .filter((n) => {
                const q = viewFilter.trim().toLowerCase();
                return !q || n.choice.label.toLowerCase().includes(q) || (n.origin ?? '').toLowerCase().includes(q);
              })
              .map((n) => {
                const on = !shown || shown.includes(n.id) || n.id === activeId;
                return (
                  <li key={n.id}>
                    <label>
                      <input
                        type="checkbox"
                        checked={on}
                        disabled={n.id === activeId}
                        onChange={() => {
                          const base = shown ?? allNodes.map((x) => x.id);
                          updateShown(on ? base.filter((x) => x !== n.id) : [...base, n.id]);
                        }}
                      />
                      <span>{n.choice.label}</span>
                      <span className="muted">{fmt(n.choice.corpus.size)}</span>
                    </label>
                  </li>
                );
              })}
          </ul>
          <form
            className="corpus-map-view-save"
            onSubmit={(e) => {
              e.preventDefault();
              saveView();
            }}
          >
            <input
              value={viewName}
              placeholder={t.corpusMapViewName}
              aria-label={t.corpusMapViewName}
              onChange={(e) => setViewName(e.target.value)}
            />
            <button type="submit" className="btn-tiny" disabled={!viewName.trim()}>
              {t.corpusMapViewSave}
            </button>
          </form>
        </DialogPanel>
      )}
      <div className="corpus-map-body">
      <div
        className={['corpus-map card-box', grid ? 'grid' : '', flowerId ? 'has-flower' : ''].join(' ')}
        ref={wrapRef}
        style={{ height: HEIGHT }}
        onPointerDown={(e) => {
          // A press on the empty map closes the flower.
          if (!(e.target as HTMLElement).closest('[data-map-node], .corpus-flower, .corpus-map-combine, .corpus-map-peptides, .corpus-map-peptide-story, .corpus-map-gather')) {
            setStory(null);
            setGatherOpen(false);
            setFlowerId(null);
            setGhost(null);
          }
        }}
      >
        <div className="corpus-map-scroll" ref={scrollRef} onScroll={onGridScroll}>
        <div className="corpus-map-content" style={grid ? { height: cells.height } : undefined}>
        {!grid && ticks.map((e) =>
          bands.some((b) => b.key === e) && bands.some((b) => b.key === e - 1) ? (
            <div
              key={`d${e}`}
              className="corpus-map-divider"
              style={{ top: yOf(10 ** e), left: PAD_LEFT - 6, width: width - PAD_LEFT - 2 }}
              title={t.corpusMapStretch}
              onPointerDown={(ev) => onBandDown(ev, e)}
              onPointerMove={onBandMove}
              onPointerUp={onBandUp}
              onPointerCancel={onBandUp}
              onDoubleClick={() => setWeights({})}
            />
          ) : null
        )}
        {!grid && <svg className="corpus-map-svg" width={width} height={HEIGHT} aria-hidden="true">
          {ticks.map((e) => (
            <g key={e}>
              <line x1={PAD_LEFT - 6} x2={width - 8} y1={yOf(10 ** e)} y2={yOf(10 ** e)} className="corpus-map-grid" />
              <text x={PAD_LEFT - 10} y={yOf(10 ** e) + 4} textAnchor="end" className="corpus-map-tick">
                {e >= 6 ? t.corpusMapMillions(fmt(10 ** (e - 6))) : fmt(10 ** e)}
              </text>
            </g>
          ))}
          {edges.map((ed, i) => {
            const a = ed.from;
            const b = ed.to;
            const my = (a.y + b.y) / 2;
            return (
              <path
                key={i}
                d={`M${a.x},${a.y} C${a.x},${my} ${b.x},${my} ${b.x},${b.y}`}
                className={['corpus-map-edge', ed.kind === 'inside' ? '' : ed.kind, ed.lit ? 'lit' : ''].join(' ')}
              />
            );
          })}
        </svg>}
        {nodes.map((n) => {
          const p = posOf(n);
          const whole = n.id.startsWith(WHOLE_COLLECTION_PREFIX);
          const cls = [
            'corpus-map-node',
            whole ? 'whole' : '',
            n.id === activeId ? 'active' : '',
            drag?.id === n.id ? 'dragging' : '',
            drag?.target === n.id || pepDrag?.target === n.id ? 'drop-target' : '',
            flowerId === n.id ? 'in-flower' : '',
            gathered.includes(n.id) ? 'gathered' : '',
            cells.parts.has(n.id) ? 'part' : '',
            related.has(n.id) ? 'related' : '',
          ].join(' ');
          return (
            <button
              key={n.id}
              type="button"
              data-map-node={n.id}
              className={cls}
              style={{ left: p.x, top: p.y, width: grid ? cells.w : undefined, zIndex: flowerId !== n.id && front.includes(n.id) ? 2 + front.indexOf(n.id) : undefined }}
              title={`${n.choice.label} · ${fmt(n.choice.corpus.size)}${n.origin ? `\n${n.origin}` : ''}`}
              aria-pressed={n.id === activeId}
              onPointerEnter={() => grid && !dragRef.current && setHoverId(n.id)}
              onPointerLeave={() => setHoverId(null)}
              onFocus={() => grid && setHoverId(n.id)}
              onBlur={() => setHoverId(null)}
              onPointerDown={(e) => onPointerDown(e, n.id, n.choice.corpus.size)}
              onPointerMove={onPointerMove}
              onPointerUp={(e) => onPointerUp(e, n)}
              onPointerCancel={() => {
                dragRef.current = null;
                setDrag(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setFlowerId((cur) => (cur === n.id ? null : n.id));
                  setGhost(null);
                }
              }}
              onDoubleClick={() => {
                setFlowerId(null);
                onActivate(n);
              }}
            >
              {n.op && OP_SYMBOL[n.op] && <span className="corpus-map-op">{OP_SYMBOL[n.op]}</span>}
              <span className="corpus-map-label">{n.choice.label}</span>
              <span className="corpus-map-size">{fmt(n.choice.corpus.size)}</span>
              {/* The size on a log scale, as the height tells it in the graph. */}
              {grid && (
                <span className="corpus-map-bar" aria-hidden="true">
                  <span style={{ width: `${(100 * Math.log10(Math.max(1, n.choice.corpus.size) + 1)) / logMax}%` }} />
                </span>
              )}
            </button>
          );
        })}

        {famNodes.map((x) => {
          const p = famPos(x);
          const f = x.family;
          const sizes = x.members.map((id) => allById.get(id)!.choice.corpus.size);
          return (
            <button
              key={f.id}
              type="button"
              data-map-node={f.id}
              className={[
                'corpus-map-node family',
                f.expanded ? 'expanded' : '',
                flowerId === f.id ? 'in-flower' : '',
                drag?.id === f.id ? 'dragging' : '',
                drag?.target === f.id ? 'drop-target' : '',
                related.has(f.id) ? 'related' : '',
              ].join(' ')}
              style={{ left: p.x, top: p.y, width: grid ? cells.w : undefined, zIndex: flowerId !== f.id && front.includes(f.id) ? 2 + front.indexOf(f.id) : undefined }}
              title={`${f.label} · ${t.familyParts(x.members.length)} · ${fmt(x.size)}`}
              aria-expanded={flowerId === f.id}
              onPointerEnter={() => grid && !dragRef.current && setHoverId(f.id)}
              onPointerLeave={() => setHoverId(null)}
              onFocus={() => grid && setHoverId(f.id)}
              onBlur={() => setHoverId(null)}
              onPointerDown={(e) => onPointerDown(e, f.id, x.size)}
              onPointerMove={onPointerMove}
              onPointerUp={(e) => onFamilyUp(e, x)}
              onPointerCancel={() => {
                dragRef.current = null;
                setDrag(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setFlowerId((v) => (v === f.id ? null : f.id));
                }
              }}
              onDoubleClick={() => {
                setFlowerId(null);
                onFamilyCompare(x.members);
              }}
            >
              <span className="corpus-map-label">{f.label}</span>
              <span className="corpus-map-size">
                {fmt(x.size)} · {t.familyParts(x.members.length)}
              </span>
              {/* The parts, side by side in proportion to their sizes. */}
              <span className="family-strip" aria-hidden="true">
                {sizes.slice(0, 40).map((n, i) => (
                  <span key={i} style={{ flexGrow: Math.max(n, 1) }} />
                ))}
              </span>
            </button>
          );
        })}
        </div>
        </div>

        {flowerFam && (
          <FamilyFlower
            key={flowerFam.family.id}
            t={t}
            label={flowerFam.family.label}
            parts={flowerFam.members.map((id) => {
              const n = allById.get(id)!;
              return { id, label: n.choice.label, size: n.choice.corpus.size };
            })}
            expanded={!!flowerFam.family.expanded}
            {...onScreen(famPos(flowerFam))}
            mapWidth={width}
            mapHeight={HEIGHT}
            onUse={() => {
              setFlowerId(null);
              onFamilyCompare(flowerFam.members);
            }}
            onUsePart={(id) => {
              setFlowerId(null);
              onActivate(allById.get(id)!);
            }}
            onToggle={() => {
              onFamilyChange(flowerFam.family.id, { expanded: !flowerFam.family.expanded });
              setFlowerId(null);
            }}
            onRename={(label) => {
              onFamilyChange(flowerFam.family.id, { label });
              setNote(t.corpusMapRenamed(label));
            }}
            onFocus={() => {
              setFocusId(flowerFam.family.id);
              setFlowerId(null);
            }}
            onHide={() => {
              hide(flowerFam.family.id);
              setFlowerId(null);
              setNote(t.corpusMapHiddenNote(flowerFam.family.label));
            }}
            onDelete={(parts) => {
              const f = flowerFam.family;
              if (parts) for (const id of flowerFam.members) onRemove(allById.get(id)!);
              onFamilyDissolve(f.id);
              setHidden(hiddenRoots.filter((r) => r !== f.id));
              setNote(parts ? t.familyDeletedAll(f.label, flowerFam.members.length) : t.familyDissolved(f.label));
              setFlowerId(null);
            }}
            onClose={() => setFlowerId(null)}
          />
        )}

        {!grid && flowerNode && flowerPos && ghost && (
          <div
            className="corpus-map-node ghost"
            style={{ left: flowerPos.x, top: yOf(ghost.size) }}
            aria-hidden="true"
          >
            <span className="corpus-map-label">{ghost.label}</span>
            <span className="corpus-map-size">{fmt(ghost.size)}</span>
          </div>
        )}
        {flowerNode && flowerPos && (
          <CorpusFlower
            key={flowerNode.id}
            t={t}
            baseUrl={baseUrl}
            choice={flowerNode.choice}
            x={flowerPos.x}
            y={flowerPos.y}
            mapWidth={width}
            mapHeight={HEIGHT}
            onUse={() => {
              setFlowerId(null);
              onActivate(flowerNode);
            }}
            onRename={
              flowerNode.renamable
                ? (label) => {
                    onRename(flowerNode, label);
                    setNote(t.corpusMapRenamed(label));
                  }
                : undefined
            }
            onShare={
              flowerNode.choice.corpus.enabled && flowerNode.choice.corpus.corpusToken
                ? () => void onShare(flowerNode).then((msg) => msg && setNote(msg))
                : undefined
            }
            onDownload={flowerNode.choice.corpus.enabled && flowerNode.choice.corpus.corpusToken ? () => onDownload(flowerNode) : undefined}
            onRemove={
              flowerNode.removable
                ? () => {
                    onRemove(flowerNode);
                    setNote(t.corpusMapRemoved(flowerNode.choice.label));
                    setFlowerId(null);
                    setGhost(null);
                  }
                : undefined
            }
            origin={flowerNode.origin}
            onFocus={() => {
              setFocusId(flowerNode.id);
              setFlowerId(null);
              setGhost(null);
            }}
            onHide={() => {
              hide(flowerNode.id);
              setNote(t.corpusMapHiddenNote(flowerNode.choice.label));
              setFlowerId(null);
              setGhost(null);
            }}
            onGhost={setGhost}
            onCreate={(g) => {
              onCreate({
                label: g.label,
                corpusToken: g.corpusToken,
                size: g.size,
                doctype: flowerNode.choice.doctype,
                parents: [flowerNode.id],
                op: 'refine',
              });
              setNote(t.corpusMapCreated(g.label, g.size));
              setFlowerId(null);
              setGhost(null);
            }}
            onClose={() => {
              setFlowerId(null);
              setGhost(null);
            }}
          />
        )}
        {pepDrag && (
          <div className="corpus-map-peptide-ghost" style={{ left: pepDrag.x, top: pepDrag.y }} aria-hidden="true">
            <PeptideIcon size={36} kind={pepDrag.kind} />
          </div>
        )}
        {story && <PeptideStory t={t} kind={story} onClose={() => setStory(null)} />}
        {gatherOpen && gathered.length > 0 && (
          <GatherBox
            t={t}
            members={gathered.map((id) => byId.get(id)!)}
            maxCompare={MAX_COMPARE}
            onRemove={(id) => {
              setGather((prev) => (prev ?? []).filter((x) => x !== id));
              setNote(t.gatherOut(byId.get(id)!.choice.label));
            }}
            onMake={(label) => {
              onFamilyCreate({ label, members: gathered, op: 'picked' });
              setNote(t.familyCreated(label));
              gatherOff();
            }}
            onUse={() => {
              onFamilyCompare(gathered);
              gatherOff();
            }}
            onOff={gatherOff}
            onClose={() => setGatherOpen(false)}
          />
        )}
        {pepBox?.kind === 'dedup' && byId.get(pepBox.id) && (
          <DedupBox
            key={pepBox.id}
            t={t}
            baseUrl={baseUrl}
            node={byId.get(pepBox.id)!}
            onClose={() => setPepBox(null)}
            onCreate={(c) => {
              const parent = byId.get(pepBox.id)!;
              onCreate({ ...c, doctype: parent.choice.doctype, parents: [parent.id], op: 'dedup' });
              setNote(t.corpusMapCreated(c.label, c.size));
              setPepBox(null);
            }}
          />
        )}
        {pepBox?.kind === 'periods' && byId.get(pepBox.id) && (
          <PeriodBox
            key={pepBox.id}
            t={t}
            baseUrl={baseUrl}
            node={byId.get(pepBox.id)!}
            room={savedMax - savedCount}
            savedMax={savedMax}
            onClose={() => setPepBox(null)}
            onCreate={(made) => {
              const parent = byId.get(pepBox.id)!;
              const ids = made.map((c) => onCreate({ ...c, doctype: parent.choice.doctype, parents: [parent.id], op: 'period' }));
              // The periods are one family, standing between the corpus and its parts.
              onFamilyCreate({ label: t.periodsFamilyName(parent.choice.label), members: ids, op: 'period', parent: parent.id });
              setNote(t.periodsCreated(made.length, parent.choice.label));
              setPepBox(null);
            }}
          />
        )}
        {pepBox?.kind === 'press' && byId.get(pepBox.id) && (
          <PressBox
            key={pepBox.id}
            t={t}
            lang={lang}
            baseUrl={baseUrl}
            node={byId.get(pepBox.id)!}
            room={savedMax - savedCount}
            savedMax={savedMax}
            onClose={() => setPepBox(null)}
            onCreate={(made, scheme) => {
              const parent = byId.get(pepBox.id)!;
              const ids = made.map((c) => onCreate({ ...c, doctype: parent.choice.doctype, parents: [parent.id], op: 'press' }));
              onFamilyCreate({ label: `${parent.choice.label} · ${scheme.toLowerCase()}`, members: ids, op: 'press', parent: parent.id });
              setNote(t.periodsCreated(made.length, parent.choice.label));
              setPepBox(null);
            }}
          />
        )}
        {pending && (
          <div className="corpus-map-combine" role="dialog" aria-label={t.corpusMapCombineTitle}>
            <div className="corpus-map-combine-head">
              <strong>{t.corpusMapCombineTitle}</strong>
              <button type="button" className="dialog-panel-close" aria-label={t.closeBtn} onClick={() => setPending(null)}>
                ×
              </button>
            </div>
            <Euler
              a={pending.a.choice.corpus.size}
              b={pending.b.choice.corpus.size}
              both={pending.overlap}
              labelA={pending.a.choice.label}
              labelB={pending.b.choice.label}
              colorA={colorA}
              colorB={colorB}
            />
            {pending.error && <p className="error-text">{pending.error}</p>}
            {pending.overlap == null && !pending.error && <p className="muted">{t.corpusMapCounting}</p>}
            {pending.overlap != null && (
              <div className="corpus-map-ops">
                {(
                  [
                    ['or', false, pending.a.choice.corpus.size + pending.b.choice.corpus.size - pending.overlap],
                    ['and', false, pending.overlap],
                    ['minus', false, pending.a.choice.corpus.size - pending.overlap],
                    ['minus', true, pending.b.choice.corpus.size - pending.overlap],
                  ] as [MergeOp, boolean, number][]
                ).map(([op, flip, n]) => {
                  const [f, s] = flip ? [pending.b, pending.a] : [pending.a, pending.b];
                  const chosen = opChoice?.op === op && opChoice.flip === flip;
                  return (
                    <button
                      key={`${op}${flip}`}
                      type="button"
                      className={chosen ? 'corpus-map-op-btn chosen' : 'corpus-map-op-btn'}
                      disabled={n === 0}
                      aria-pressed={chosen}
                      onClick={() => choose(op, flip)}
                    >
                      <span className="corpus-map-op-name">
                        {op === 'minus'
                          ? `${t.corpusMapOpName.minus(f.choice.label, s.choice.label)}`
                          : t.corpusMapOpName[op]}{' '}
                        <span aria-hidden="true">{OP_SYMBOL[op]}</span>
                      </span>
                      <span className="corpus-map-op-size">{fmt(n)}</span>
                    </button>
                  );
                })}
              </div>
            )}
            {opChoice && (
              <form
                className="corpus-map-name field-stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  void create();
                }}
              >
                <label>
                  {t.corpusMapNameLabel}
                  <input value={name} onChange={(e) => setName(e.target.value)} />
                </label>
                <button type="submit" className="btn-primary" disabled={busy}>
                  {t.corpusMapSave}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
        <div className="corpus-map-peptides corpus-map-rail" role="group" aria-label={t.peptidesLabel}>
          {PEPTIDES.map((kind) => (
            <button
              key={kind}
              type="button"
              data-map-node={PEPTIDE_PREFIX + kind}
              className={[
                'corpus-map-peptide',
                kind === 'gather' && gathered.length > 0 ? 'charged' : '',
                drag?.target === PEPTIDE_PREFIX + kind ? 'drop-target' : '',
                pepDrag?.kind === kind ? 'lifted' : '',
              ].join(' ')}
              title={peptideHint(t, kind)}
              aria-expanded={story === kind || (kind === 'gather' && gatherOpen)}
              onPointerDown={(e) => onPepDown(e, kind)}
              onPointerMove={onPepMove}
              onPointerUp={onPepUp}
              onPointerCancel={() => {
                pepRef.current = null;
                setPepDrag(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (kind === 'gather' && gathered.length > 0) setGatherOpen((v) => !v);
                  else setStory((v) => (v === kind ? null : kind));
                }
              }}
            >
              <PeptideIcon kind={kind} size={26} />
              <span className="corpus-map-peptide-name">{peptideName(t, kind)}</span>
              {kind === 'gather' && gathered.length > 0 && <span className="corpus-map-peptide-count">{gathered.length}</span>}
            </button>
          ))}
        </div>
      </div>
      {note && <p className="muted corpus-map-note" role="status">{note}</p>}
    </div>
  );
};

/** Two circles with areas in proportion to the sizes, placed so the overlap is about right. */
const Euler: React.FC<{
  a: number;
  b: number;
  both: number | null;
  labelA: string;
  labelB: string;
  colorA: string;
  colorB: string;
}> = ({ a, b, both, labelA, labelB, colorA, colorB }) => {
  const W = 300;
  const H = 150;
  const maxR = 60;
  const big = Math.max(a, b, 1);
  const rA = Math.max(6, Math.sqrt(a / big) * maxR);
  const rB = Math.max(6, Math.sqrt(b / big) * maxR);
  const share = both == null ? 0 : both / Math.max(1, Math.min(a, b));
  const dMax = rA + rB + 10;
  const dMin = Math.abs(rA - rB);
  const d = both == null ? rA + rB - 4 : dMax - share * (dMax - dMin);
  const cxA = W / 2 - d / 2 + (rA - rB) / 4;
  const cxB = cxA + d;
  const cy = H / 2 + 6;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} role="img" aria-label={`${labelA} · ${labelB}`}>
      <circle cx={cxA} cy={cy} r={rA} fill={colorA} fillOpacity={0.25} stroke={colorA} strokeWidth={2} />
      <circle cx={cxB} cy={cy} r={rB} fill={colorB} fillOpacity={0.25} stroke={colorB} strokeWidth={2} />
      <text x={cxA} y={cy - rA - 6} textAnchor="middle" className="corpus-map-euler-label">
        {labelA.length > 28 ? `${labelA.slice(0, 27)}…` : labelA}
      </text>
      <text x={cxB} y={Math.min(cy + rB + 16, H - 2)} textAnchor="middle" className="corpus-map-euler-label">
        {labelB.length > 28 ? `${labelB.slice(0, 27)}…` : labelB}
      </text>
      {both != null && both > 0 && (
        <text x={(cxA + rA + cxB - rB) / 2} y={cy + 4} textAnchor="middle" className="corpus-map-euler-num">
          {fmt(both)}
        </text>
      )}
    </svg>
  );
};
