/**
 * Finds where a concordance hit stands on the page in the National Library's own viewer data:
 * URN → catalogue id (api.nb.no catalogue), then the book's IIIF Content Search service, asked
 * for the hit with its neighbouring words as a phrase. The result is the page and the word boxes
 * in page-image pixels, so a IIIF region around them can be shown with the hit marked.
 * Access rules are NB's own: the image server only returns what nb.no itself would show.
 */

const CATALOG = 'https://api.nb.no/catalog/v1';
const IMAGE = 'https://www.nb.no/services/image/resolver';

export interface PageHit {
  /** Page id for the image server, e.g. URN:NBN:no-nb_digibok_2021031148546_0001. */
  pageId: string;
  /** Word boxes of the hit, in page-image pixels. */
  boxes: { x: number; y: number; w: number; h: number }[];
  /** The phrase that found it. */
  phrase: string;
  /** Size of the page image from the book's manifest (null when the manifest does not give it). */
  page: { width: number; height: number } | null;
  /** Catalogue id of the book (for its IIIF manifest). */
  id: string;
}

export function fullUrn(urn: string): string {
  if (urn.startsWith('URN:')) return urn;
  if (/^(digibok|digavis|digitidsskrift)_/.test(urn)) return `URN:NBN:no-nb_${urn}`;
  if (/^\d{13}$/.test(urn)) return `URN:NBN:no-nb_digibok_${urn}`;
  return urn;
}

const idCache = new Map<string, Promise<string | null>>();

/** The catalogue id for a URN (cached for the session). */
export function catalogId(urn: string): Promise<string | null> {
  const key = fullUrn(urn);
  let p = idCache.get(key);
  if (!p) {
    p = (async () => {
      const res = await fetch(`${CATALOG}/items?q=${encodeURIComponent(`"${key}"`)}&size=5`);
      if (!res.ok) return null;
      const data = await res.json();
      const items: { id: string; metadata?: { identifiers?: { urn?: string } } }[] = data?._embedded?.items ?? [];
      const hit = items.find((it) => it.metadata?.identifiers?.urn?.toLowerCase() === key.toLowerCase());
      return hit?.id ?? null;
    })().catch(() => null);
    idCache.set(key, p);
  }
  return p;
}

/** Words only: punctuation tokens from the concordance would make the phrase search fail. */
const words = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''));

interface SearchHit {
  annotations: string[];
}

async function search(id: string, q: string): Promise<{ hits: SearchHit[] } | null> {
  const res = await fetch(`${CATALOG}/contentsearch/${id}/search?q=${encodeURIComponent(q)}`);
  if (!res.ok) return null;
  return res.json();
}

function parseAnnotation(a: string): { pageId: string; box: PageHit['boxes'][number] } | null {
  const m = a.match(/annotation\/([^#]+)#xywh=(\d+),(\d+),(\d+),(\d+)/);
  if (!m) return null;
  return { pageId: m[1], box: { x: +m[2], y: +m[3], w: +m[4], h: +m[5] } };
}

/** All places the phrase that found the hit stands in the book, in the search service's order. */
export interface LocatedHits {
  id: string;
  phrase: string;
  hits: { pageId: string; boxes: PageHit['boxes'] }[];
}

/**
 * Locates the hit: tries the hit with two words on each side, then one, then one after, then the
 * hit alone, and keeps every place the first phrase the book's search finds stands. The concordance
 * line is usually the first, but not always, so the reader can step through them. Null when nothing
 * is found (OCR differs from the corpus text, or the book is not searchable from here).
 */
export async function locateHit(urn: string, left: string, hit: string, right: string): Promise<LocatedHits | null> {
  const id = await catalogId(urn);
  if (!id) return null;
  const L = words(left);
  const H = words(hit);
  const R = words(right);
  if (H.length === 0) return null;
  const tries: string[][] = [
    [...L.slice(-2), ...H, ...R.slice(0, 2)],
    [...L.slice(-1), ...H, ...R.slice(0, 1)],
    [...H, ...R.slice(0, 1)],
    [...L.slice(-1), ...H],
    H,
  ];
  const seen = new Set<string>();
  for (const t of tries) {
    const phrase = t.join(' ');
    if (!phrase || seen.has(phrase)) continue;
    seen.add(phrase);
    const data = await search(id, t.length > 1 ? `"${phrase}"` : phrase);
    // Mark only the hit word(s), not the neighbours used to find the place.
    const before = t === H ? 0 : t.indexOf(H[0]);
    const hits = (data?.hits ?? []).flatMap((h) => {
      const parsed = h.annotations.map(parseAnnotation).filter((x): x is NonNullable<typeof x> => !!x);
      if (parsed.length === 0) return [];
      const own = parsed.slice(Math.max(0, before), Math.max(0, before) + H.length);
      const pageId = (own[0] ?? parsed[0]).pageId;
      const boxes = (own.length ? own : parsed).filter((p) => p.pageId === pageId).map((p) => p.box);
      return [{ pageId, boxes }];
    });
    if (hits.length) return { id, phrase, hits };
  }
  return null;
}

interface Canvas {
  '@id': string;
  width?: number;
  height?: number;
}

const canvasCache = new Map<string, Promise<Canvas[]>>();

/** The pages of the book's IIIF manifest, in order (cached for the session; a failed fetch is tried again). */
function manifestCanvases(id: string): Promise<Canvas[]> {
  let p = canvasCache.get(id);
  if (!p) {
    p = (async () => {
      const res = await fetch(`${CATALOG}/iiif/${id}/manifest`);
      if (!res.ok) throw new Error(`manifest ${res.status}`);
      const m = await res.json();
      return (m?.sequences?.[0]?.canvases ?? []) as Canvas[];
    })().catch(() => {
      canvasCache.delete(id);
      return [];
    });
    canvasCache.set(id, p);
  }
  return p;
}

const isPage = (pageId: string) => (c: Canvas) => c['@id'].endsWith(`/${pageId}`);

/**
 * One located place made ready to show, with the page's size from the manifest. Whether the page is
 * open from here is told by the image itself (403 when it is not), not by info.json: the image
 * server has answered info.json with 200 and an empty body since December 2026.
 */
export async function loadHit(id: string, phrase: string, h: LocatedHits['hits'][number]): Promise<PageHit> {
  const c = (await manifestCanvases(id)).find(isPage(h.pageId));
  return { ...h, phrase, id, page: c?.width && c?.height ? { width: c.width, height: c.height } : null };
}

/** A region of the page around the boxes, with the boxes as fractions of it (for an overlay). */
export function regionAround(hit: PageHit, widthPx = 900) {
  const x0 = Math.min(...hit.boxes.map((b) => b.x));
  const y0 = Math.min(...hit.boxes.map((b) => b.y));
  const x1 = Math.max(...hit.boxes.map((b) => b.x + b.w));
  const y1 = Math.max(...hit.boxes.map((b) => b.y + b.h));
  const lineH = Math.max(20, y1 - y0);
  // Kept inside the page, so the server returns exactly this region and the marks line up.
  const pw = hit.page?.width ?? Infinity;
  const ph = hit.page?.height ?? Infinity;
  const rx = Math.max(0, Math.round(x0 - 650));
  const ry = Math.max(0, Math.round(y0 - lineH * 3.2));
  const rw = Math.round(Math.min(pw, x1 + 650) - rx);
  const rh = Math.round(Math.min(ph, y1 + lineH * 3.2) - ry);
  return {
    // NB's image server wants the width as "w,0" (a standard "w," gives another size).
    src: `${IMAGE}/${hit.pageId}/${rx},${ry},${rw},${rh}/${widthPx},0/0/native.jpg`,
    aspect: rw / rh,
    marks: hit.boxes.map((b) => ({
      left: (b.x - rx) / rw,
      top: (b.y - ry) / rh,
      width: b.w / rw,
      height: b.h / rh,
    })),
  };
}

/**
 * Whether the whole page is open from here, as Tilereflow asks for it. Books under NB's access
 * rules may give small cuts but not whole pages (403), and the reader would then stay blank.
 */
export async function wholePageOpen(pageId: string): Promise<boolean> {
  try {
    return (await fetch(`${IMAGE}/${pageId}/full/1200,/0/native.jpg`, { method: 'HEAD' })).ok;
  } catch {
    // A 403 comes without CORS headers, so the browser reports it as a failed request.
    return false;
  }
}

/** 1-based page number of a page id in the book's IIIF manifest (the order Tilereflow pages in). */
export async function pageNumber(id: string, pageId: string): Promise<number | null> {
  const i = (await manifestCanvases(id)).findIndex(isPage(pageId));
  return i >= 0 ? i + 1 : null;
}

/**
 * Tilereflow opened on the page (its share link: #open=nb:<urn>&page=<n>), with the phrase as q=
 * so a Tilereflow that knows it can mark the hits (older versions ignore it).
 */
export function tilereflowUrl(urn: string, page: number | null, q?: string): string {
  const base = 'https://yoonsen.github.io/Tilereflow/';
  const params = new URLSearchParams({ open: `nb:${fullUrn(urn)}` });
  if (page) params.set('page', String(page));
  if (q) params.set('q', q);
  return `${base}#${params.toString()}`;
}

/**
 * The book in Nettbiblioteket's own viewer, with the hit as its search. Its `page` counts from 0 in
 * the manifest's order (cover = 0), one less than `pageNumber`.
 */
export function nettbiblioteketUrl(urn: string, page: number | null, q: string): string {
  const params = new URLSearchParams({ searchText: q });
  if (page) params.set('page', String(page - 1));
  return `https://www.nb.no/items/${fullUrn(urn)}?${params.toString()}`;
}

/** Tilereflow's command to put the book on its reading list (opened in its own tab, where its list lives). */
export function tilereflowAddUrl(urn: string): string {
  return `https://yoonsen.github.io/Tilereflow/#${new URLSearchParams({ add: `nb:${fullUrn(urn)}` }).toString()}`;
}
