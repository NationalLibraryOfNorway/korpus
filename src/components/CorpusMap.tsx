import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { buildCorpusRequest } from '../api';
import { useSeriesPalette } from '../chartTheme';
import { CompareCorpus, MergeOp, WHOLE_COLLECTION_PREFIX, mergeDoctype, mergeQuery } from '../compare';
import { UiStrings } from '../i18n';
import { CorpusFlower, Ghost } from './CorpusFlower';
import { ViewTileSlot } from '../ViewTileSlot';

/**
 * Corpora as objects on a map: height is size (log scale, the whole collections at the top, small
 * corpora at the bottom), lines show what a corpus was made from. Drag one onto another to combine
 * them (∪, ∩, ∖) with a proportional Euler preview; click to search in it. Sideways place is free
 * and remembered.
 */

export interface MapNode {
  id: string;
  choice: CompareCorpus;
  /** Ids of the corpora this one was made from, when it was made on the map. */
  parents?: string[];
  op?: MapOp;
}

/** `minus` is the first parent without the second; `refine` is one parent cut by a metadata field. */
export type MapOp = MergeOp | 'refine';

const POS_KEY = 'neo-dhlab-corpus-map-x';
const HEIGHT = 560;
const PAD_Y = 44;
const PAD_LEFT = 64;

function loadPositions(): Record<string, number> {
  try {
    const v = JSON.parse(localStorage.getItem(POS_KEY) ?? '{}');
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}

const OP_SYMBOL: Record<MapOp, string> = { or: '∪', and: '∩', minus: '∖', refine: '' };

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
  onOpenPanel: () => void;
  /** Back to the view the map was opened from, without picking a corpus. */
  onBack?: () => void;
  /** Saves a corpus made on the map; it shows up as a new node. */
  onCreate: (c: {
    label: string;
    corpusToken: string;
    size: number;
    doctype: string[];
    parents: string[];
    op: MapOp;
  }) => void;
}> = ({ t, baseUrl, nodes, activeId, onActivate, onOpenPanel, onBack, onCreate }) => {
  const palette = useSeriesPalette();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(800);
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(320, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const [stored, setStored] = useState<Record<string, number>>(loadPositions);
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

  // Vertical scale: log10 of the size, from the largest corpus down to the smallest.
  const sizes = nodes.map((n) => Math.max(1, n.choice.corpus.size));
  const logMax = Math.ceil(Math.log10(Math.max(10, ...sizes)) * 2) / 2;
  const logMin = Math.min(Math.floor(Math.log10(Math.min(...sizes, 1e9))), logMax - 1);
  const yOf = useCallback(
    (size: number) => {
      const f = (logMax - Math.log10(Math.max(1, size))) / (logMax - logMin);
      return PAD_Y + f * (HEIGHT - 2 * PAD_Y);
    },
    [logMax, logMin]
  );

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
    const pending = nodes.filter((n) => !out.has(n.id));
    // Parents first, so children can sit under them.
    for (let pass = 0; pass < 4 && pending.length; pass++) {
      for (let i = pending.length - 1; i >= 0; i--) {
        const n = pending[i];
        const ps = (n.parents ?? []).filter((p) => byId.has(p));
        if (ps.some((p) => !out.has(p)) && pass < 3) continue;
        let x = stored[n.id];
        if (x == null) {
          const base = ps.length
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
    return out;
  }, [nodes, stored, byId]);

  const plotW = width - PAD_LEFT - 16;
  const xOf = (frac: number) => PAD_LEFT + frac * plotW;

  // Cards at about the same height push each other sideways until they no longer overlap.
  // Cards the user has placed move least.
  const xPx = useMemo(() => {
    const items = nodes.map((n) => ({
      id: n.id,
      x: xOf(xFrac.get(n.id) ?? 0.5),
      y: yOf(n.choice.corpus.size),
      w: Math.min(176, Math.max(n.choice.label.length, 9) * 6.6 + 30),
      give: stored[n.id] != null ? 0.15 : 1,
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
  }, [nodes, xFrac, stored, width, logMin, logMax]);

  // ---------- Drag ----------
  const [drag, setDrag] = useState<{ id: string; x: number; y: number; target: string | null } | null>(null);
  const dragRef = useRef<{ id: string; sx: number; sy: number; moved: boolean; ox: number; oy: number } | null>(null);

  const onPointerDown = (e: React.PointerEvent, n: MapNode) => {
    if (e.button !== 0) return;
    const rect = wrapRef.current!.getBoundingClientRect();
    dragRef.current = {
      id: n.id,
      sx: e.clientX,
      sy: e.clientY,
      moved: false,
      ox: (xPx.get(n.id) ?? 0) - (e.clientX - rect.left),
      oy: yOf(n.choice.corpus.size) - (e.clientY - rect.top),
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return;
    d.moved = true;
    const rect = wrapRef.current!.getBoundingClientRect();
    const el = e.currentTarget as HTMLElement;
    el.style.pointerEvents = 'none';
    const under = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-map-node]');
    el.style.pointerEvents = '';
    const target = under?.dataset.mapNode && under.dataset.mapNode !== d.id ? under.dataset.mapNode : null;
    setDrag({ id: d.id, x: e.clientX - rect.left + d.ox, y: e.clientY - rect.top + d.oy, target });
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
    if (cur?.target) {
      const b = byId.get(cur.target);
      if (b) void startCombine(n, b);
    } else if (cur) {
      savePos(n.id, Math.min(0.97, Math.max(0.03, (cur.x - PAD_LEFT) / plotW)));
    }
  };

  // ---------- Combine ----------
  const [pending, setPending] = useState<Pending | null>(null);
  const [opChoice, setOpChoice] = useState<{ op: MergeOp; flip: boolean } | null>(null);
  const [flowerId, setFlowerId] = useState<string | null>(null);
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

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
  const posOf = (n: MapNode) =>
    drag?.id === n.id ? { x: drag.x, y: drag.y } : { x: xPx.get(n.id) ?? 0, y: yOf(n.choice.corpus.size) };

  const edges: { from: MapNode; to: MapNode; made: boolean; op?: MapOp }[] = [];
  for (const n of nodes) {
    const ps = (n.parents ?? []).map((p) => byId.get(p)).filter((p): p is MapNode => !!p);
    if (ps.length) {
      ps.forEach((p) => edges.push({ from: p, to: n, made: true, op: n.op }));
    } else if (!n.id.startsWith(WHOLE_COLLECTION_PREFIX)) {
      // Everything else lies inside its whole collection.
      for (const d of n.choice.doctype) {
        const w = byId.get(`${WHOLE_COLLECTION_PREFIX}${d}`);
        if (w) edges.push({ from: w, to: n, made: false });
      }
    }
  }

  const flowerNode = flowerId ? byId.get(flowerId) ?? null : null;
  const flowerPos = flowerNode ? posOf(flowerNode) : null;

  const ticks: number[] = [];
  for (let e = Math.ceil(logMin); e <= Math.floor(logMax); e++) ticks.push(e);

  const colorA = palette[0];
  const colorB = palette[2] ?? palette[1];

  return (
    <div className="corpus-map-panel">
      <div className="panel-head corpus-map-head">
        <ViewTileSlot />
        <p className="muted corpus-map-intro">{t.corpusMapIntro}</p>
        <div className="corpus-map-actions">
          <button type="button" className="btn-tiny" onClick={onOpenPanel}>
            {t.corpusMapPanel}
          </button>
          {onBack && (
            <button type="button" className="btn-tiny" onClick={onBack}>
              {t.corpusMapBack}
            </button>
          )}
        </div>
      </div>
      <div
        className={flowerId ? 'corpus-map card-box has-flower' : 'corpus-map card-box'}
        ref={wrapRef}
        style={{ height: HEIGHT }}
        onPointerDown={(e) => {
          // A press on the empty map closes the flower.
          if (!(e.target as HTMLElement).closest('[data-map-node], .corpus-flower, .corpus-map-combine')) {
            setFlowerId(null);
            setGhost(null);
          }
        }}
      >
        <svg className="corpus-map-svg" width={width} height={HEIGHT} aria-hidden="true">
          {ticks.map((e) => (
            <g key={e}>
              <line x1={PAD_LEFT - 6} x2={width - 8} y1={yOf(10 ** e)} y2={yOf(10 ** e)} className="corpus-map-grid" />
              <text x={PAD_LEFT - 10} y={yOf(10 ** e) + 4} textAnchor="end" className="corpus-map-tick">
                {e >= 6 ? t.corpusMapMillions(fmt(10 ** (e - 6))) : fmt(10 ** e)}
              </text>
            </g>
          ))}
          {edges.map((ed, i) => {
            const a = posOf(ed.from);
            const b = posOf(ed.to);
            const my = (a.y + b.y) / 2;
            return (
              <path
                key={i}
                d={`M${a.x},${a.y} C${a.x},${my} ${b.x},${my} ${b.x},${b.y}`}
                className={ed.made ? 'corpus-map-edge made' : 'corpus-map-edge'}
              />
            );
          })}
        </svg>
        {nodes.map((n) => {
          const p = posOf(n);
          const whole = n.id.startsWith(WHOLE_COLLECTION_PREFIX);
          const cls = [
            'corpus-map-node',
            whole ? 'whole' : '',
            n.id === activeId ? 'active' : '',
            drag?.id === n.id ? 'dragging' : '',
            drag?.target === n.id ? 'drop-target' : '',
            flowerId === n.id ? 'in-flower' : '',
          ].join(' ');
          return (
            <button
              key={n.id}
              type="button"
              data-map-node={n.id}
              className={cls}
              style={{ left: p.x, top: p.y }}
              title={`${n.choice.label} · ${fmt(n.choice.corpus.size)}`}
              aria-pressed={n.id === activeId}
              onPointerDown={(e) => onPointerDown(e, n)}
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
            </button>
          );
        })}

        {flowerNode && flowerPos && ghost && (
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
