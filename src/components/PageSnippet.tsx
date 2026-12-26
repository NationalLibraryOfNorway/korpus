import React, { useEffect, useState } from 'react';
import { UiStrings } from '../i18n';
import { BookReader } from './BookReader';
import { LocatedHits, PageHit, loadHit, locateHit, nettbiblioteketUrl, pageNumber, regionAround, tilereflowAddUrl, tilereflowUrl, wholePageOpen } from '../nbPage';

/**
 * A cut from the original page around a concordance hit, with the hit marked in yellow.
 * The page and word boxes come from the book's IIIF search at NB; the image from NB's image
 * server, which applies NB's access rules (what nb.no would show from here). The phrase may
 * stand more than once in the book, so the reader can step from place to place.
 */
export const PageSnippet: React.FC<{
  t: UiStrings;
  urn: string;
  left: string;
  hit: string;
  right: string;
  /** Book title, for the reading panel's heading. */
  title: string;
}> = ({ t, urn, left, hit, right, title }) => {
  const [reading, setReading] = useState(false);
  const [located, setLocated] = useState<LocatedHits | null>(null);
  const [state, setState] = useState<'finding' | 'notfound' | 'closed' | 'ready'>('finding');
  const [index, setIndex] = useState(0);
  const [current, setCurrent] = useState<PageHit | null>(null);
  const [loaded, setLoaded] = useState(false);
  /** The image's own shape: the server may round the size a little differently from the region. */
  const [natural, setNatural] = useState<number | null>(null);
  const [pageNo, setPageNo] = useState<number | null>(null);
  /** Is the whole page open from here (null until known)? Without it the reader would be blank. */
  const [readable, setReadable] = useState<boolean | null>(null);

  useEffect(() => {
    let alive = true;
    setState('finding');
    setLocated(null);
    setIndex(0);
    locateHit(urn, left, hit, right)
      .then((l) => {
        if (!alive) return;
        if (!l) return setState('notfound');
        setLocated(l);
      })
      .catch(() => alive && setState('notfound'));
    return () => {
      alive = false;
    };
  }, [urn, left, hit, right]);

  // The place on show: its page size and page number (for the links). A page that is not open from
  // here shows when its image fails to load.
  useEffect(() => {
    if (!located) return;
    let alive = true;
    const h = located.hits[index];
    setLoaded(false);
    setNatural(null);
    setPageNo(null);
    setReadable(null);
    void loadHit(located.id, located.phrase, h).then((p) => {
      if (!alive) return;
      setCurrent(p);
      setState('ready');
    });
    void wholePageOpen(h.pageId).then((ok) => alive && setReadable(ok));
    void pageNumber(located.id, h.pageId).then((n) => alive && setPageNo(n));
    return () => {
      alive = false;
    };
  }, [located, index]);

  const region = current && state === 'ready' ? regionAround(current) : null;
  const count = located?.hits.length ?? 0;

  return (
    <div className="page-snippet">
      {state === 'finding' && <p className="muted page-snippet-note">{t.concPageFinding}</p>}
      {state === 'notfound' && <p className="muted page-snippet-note">{t.concPageNotFound}</p>}
      {state === 'closed' && <p className="muted page-snippet-note">{t.concPageClosed}</p>}
      {count > 1 && (
        <div className="page-snippet-steps" role="group" aria-label={t.concPageSteps}>
          <button
            type="button"
            className="btn-tiny"
            disabled={index === 0}
            aria-label={t.concPagePrev}
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
          >
            ‹
          </button>
          <span className="muted" aria-live="polite">
            {t.concPageOf(index + 1, count, located?.phrase ?? hit)}
          </span>
          <button
            type="button"
            className="btn-tiny"
            disabled={index >= count - 1}
            aria-label={t.concPageNext}
            onClick={() => setIndex((i) => Math.min(count - 1, i + 1))}
          >
            ›
          </button>
        </div>
      )}
      {region && (
        <figure className="page-snippet-figure" style={{ aspectRatio: `${natural ?? region.aspect}` }}>
          <img
            key={region.src}
            src={region.src}
            alt={t.concPageAlt(hit)}
            onLoad={(e) => {
              const img = e.currentTarget;
              if (img.naturalWidth && img.naturalHeight) setNatural(img.naturalWidth / img.naturalHeight);
              setLoaded(true);
            }}
            onError={() => setState('closed')}
          />
          {loaded &&
            region.marks.map((m, i) => (
              <span
                key={i}
                className="page-snippet-mark"
                style={{
                  left: `${m.left * 100}%`,
                  top: `${m.top * 100}%`,
                  width: `${m.width * 100}%`,
                  height: `${m.height * 100}%`,
                }}
              />
            ))}
        </figure>
      )}
      {state === 'ready' && readable === false && (
        <div className="page-snippet-links">
          <span className="muted">{t.concPageCutOnly}</span>
          <a className="btn-tiny page-snippet-read" href={nettbiblioteketUrl(urn, pageNo, hit)} target="_blank" rel="noopener noreferrer">
            {t.concPageOpenNb}
          </a>
        </div>
      )}
      {state === 'ready' && readable && (
        <div className="page-snippet-links">
          <button type="button" className="btn-tiny page-snippet-read" onClick={() => setReading(true)}>
            {t.concPageTilereflow}
          </button>
        </div>
      )}
      {reading && (
        <BookReader t={t} url={tilereflowUrl(urn, pageNo, hit)} addUrl={tilereflowAddUrl(urn)} title={title} onClose={() => setReading(false)} />
      )}
    </div>
  );
};
