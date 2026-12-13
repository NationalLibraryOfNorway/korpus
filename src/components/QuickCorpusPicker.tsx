import React, { useEffect, useRef, useState } from 'react';
import type { ActiveCorpus } from '../api';
import type { UiStrings } from '../i18n';

/**
 * The ▾ half of the corpus chip: a small menu over the search field with the last corpora used and the whole
 * collection, to flip between them in two clicks. Everything else (building, uploading, comparing, the full
 * lists) stays in the corpus sheet behind the chip's name.
 */
export const QuickCorpusPicker: React.FC<{
  t: UiStrings;
  recent: ActiveCorpus[];
  /** Shown instead while there are no recent corpora: ready-made corpora to start flipping with. */
  starters?: ActiveCorpus[];
  activeToken: string | null;
  wholeLabel: string;
  unitOf: (c: ActiveCorpus) => string;
  onPick: (c: ActiveCorpus | null) => void;
}> = ({ t, recent, starters = [], activeToken, wholeLabel, unitOf, onPick }) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  // Items: the recent corpora, then the whole collection (null).
  const showStarters = recent.length === 0 && starters.length > 0;
  const list = showStarters ? starters : recent;
  const items: (ActiveCorpus | null)[] = [...list, null];
  const activeIndex = activeToken ? items.findIndex((c) => c?.corpusToken === activeToken) : items.length - 1;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    // Focus the active item (or the first) when the menu opens.
    itemRefs.current[Math.max(0, activeIndex)]?.focus();
    return () => document.removeEventListener('pointerdown', onDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const close = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };
  const pick = (c: ActiveCorpus | null, i: number) => {
    setOpen(false);
    if (i !== activeIndex) onPick(c);
  };
  const onKey = (e: React.KeyboardEvent) => {
    const at = itemRefs.current.findIndex((el) => el === document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = items.length;
      const next = e.key === 'ArrowDown' ? (at + 1) % n : (at - 1 + n) % n;
      itemRefs.current[next]?.focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <span className="quick-corpus" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="composer-chip quick-corpus-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t.quickCorpusLabel}
        title={t.quickCorpusLabel}
        onClick={() => setOpen((v) => !v)}
      >
        <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="quick-corpus-menu" role="menu" aria-label={t.quickCorpusLabel} onKeyDown={onKey}>
          <div className="quick-corpus-head muted">
            {showStarters ? t.presetCorporaHeader : t.recentCorporaHeader}
          </div>
          {list.length === 0 && <div className="quick-corpus-empty muted">{t.quickCorpusEmpty}</div>}
          {items.map((c, i) => (
            <button
              key={c ? c.corpusToken : 'whole'}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              type="button"
              role="menuitemradio"
              aria-checked={i === activeIndex}
              className={`quick-corpus-item${i === activeIndex ? ' is-active' : ''}${c ? '' : ' is-whole'}`}
              onClick={() => pick(c, i)}
            >
              <span className="quick-corpus-name">{c ? c.label : wholeLabel}</span>
              {c && (
                <span className="muted quick-corpus-size">
                  {c.size.toLocaleString('nb-NO')} {unitOf(c)}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </span>
  );
};
