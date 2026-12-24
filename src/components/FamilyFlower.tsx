import React, { useEffect, useState } from 'react';
import { UiStrings } from '../i18n';
import { petalCard, petalLayout } from './CorpusFlower';

/**
 * The flower of a corpus family: use it in the search (its parts side by side), look at its parts,
 * show them on the map or gather them into the family card again, rename, hide or delete it.
 */

export interface FamilyPart {
  id: string;
  label: string;
  size: number;
}

type PetalId = 'use' | 'parts' | 'toggle' | 'focus' | 'rename' | 'hide' | 'delete';

const fmt = (n: number) => n.toLocaleString('nb-NO');

export const FamilyFlower: React.FC<{
  t: UiStrings;
  label: string;
  parts: FamilyPart[];
  expanded: boolean;
  /** Centre of the card, in map pixels. */
  x: number;
  y: number;
  mapWidth: number;
  mapHeight: number;
  onUse: () => void;
  onUsePart: (id: string) => void;
  onToggle: () => void;
  onRename: (label: string) => void;
  onHide: () => void;
  /** Shows only the family, its parts and what it was split from, for a while. */
  onFocus: () => void;
  /** Deletes the family; with `parts`, its parts go from My corpora too. */
  onDelete: (parts: boolean) => void;
  onClose: () => void;
}> = ({ t, label, parts, expanded, x, y, mapWidth, mapHeight, onUse, onUsePart, onToggle, onRename, onHide, onFocus, onDelete, onClose }) => {
  const [open, setOpen] = useState<'parts' | 'rename' | 'delete' | null>(null);
  const [newName, setNewName] = useState(label);
  const petals: PetalId[] = ['use', 'parts', 'toggle', 'focus', 'rename', 'hide', 'delete'];
  const pos = petalLayout(petals.length, x, y, mapWidth, mapHeight);
  const openIdx = open ? petals.indexOf(open) : -1;
  const card = petalCard(openIdx >= 0 ? pos[openIdx] : null, mapWidth, mapHeight, open === 'parts' ? 300 : 260);
  const biggest = Math.max(1, ...parts.map((p) => p.size));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (open) setOpen(null);
      else onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const name: Record<PetalId, string> = {
    use: t.corpusMapUse,
    parts: t.familyParts(parts.length),
    toggle: expanded ? t.familyCollapse : t.familyExplode,
    focus: t.corpusMapFocus,
    rename: t.corpusMapRename,
    hide: t.corpusMapHide,
    delete: t.familyDelete,
  };
  const press = (p: PetalId) => {
    if (p === 'use') onUse();
    else if (p === 'toggle') onToggle();
    else if (p === 'hide') onHide();
    else if (p === 'focus') onFocus();
    else setOpen((cur) => (cur === p ? null : p));
  };

  return (
    <div className="corpus-flower" onPointerDown={(e) => e.stopPropagation()} role="group" aria-label={t.familyLabel}>
      <svg className="corpus-flower-stems" width={mapWidth} height={mapHeight} aria-hidden="true">
        {pos.map((p, i) => (
          <line key={i} x1={x} y1={y} x2={p.x} y2={p.y} />
        ))}
      </svg>
      {petals.map((p, i) => (
        <button
          key={p}
          type="button"
          className={['corpus-flower-petal', p === 'use' ? 'use' : '', p === 'delete' ? 'remove' : '', open === p ? 'open' : ''].join(' ')}
          style={{ left: pos[i].x, top: pos[i].y }}
          aria-expanded={p === 'parts' || p === 'rename' || p === 'delete' ? open === p : undefined}
          onClick={() => press(p)}
        >
          {name[p]}
        </button>
      ))}
      {open === 'parts' && (
        <div className="corpus-flower-card family-parts" style={card} role="group" aria-label={name.parts}>
          <p className="muted family-parts-hint">{t.familyPartsHint}</p>
          <ul>
            {parts.map((p) => (
              <li key={p.id}>
                <button type="button" title={t.corpusMapUse} onClick={() => onUsePart(p.id)}>
                  <span className="family-parts-label">{p.label}</span>
                  <span className="family-parts-bar" aria-hidden="true">
                    <span style={{ width: `${(p.size / biggest) * 100}%` }} />
                  </span>
                  <span className="muted family-parts-size">{fmt(p.size)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {open === 'rename' && (
        <form
          className="corpus-flower-card field-stack"
          style={card}
          aria-label={t.corpusMapRename}
          onSubmit={(e) => {
            e.preventDefault();
            if (newName.trim()) onRename(newName.trim());
            setOpen(null);
          }}
        >
          <label>
            {t.corpusMapRename}
            <input autoFocus value={newName} onChange={(e) => setNewName(e.target.value)} />
          </label>
          <button type="submit" className="btn-primary" disabled={!newName.trim() || newName.trim() === label}>
            {t.corpusMapRenameSave}
          </button>
        </form>
      )}
      {open === 'delete' && (
        <div className="corpus-flower-card" style={card} role="group" aria-label={t.familyDelete}>
          <p className="corpus-flower-ask">{t.familyDeleteAsk(label, parts.length)}</p>
          <div className="corpus-flower-actions family-delete-actions">
            <button type="button" className="btn-secondary" autoFocus onClick={() => setOpen(null)}>
              {t.cancelBtn}
            </button>
            <button type="button" className="btn-secondary" onClick={() => onDelete(false)}>
              {t.familyDeleteOnly}
            </button>
            <button type="button" className="btn-primary" onClick={() => onDelete(true)}>
              {t.familyDeleteAll}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
