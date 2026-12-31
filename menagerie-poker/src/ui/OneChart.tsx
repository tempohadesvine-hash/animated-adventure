import { useMemo, useState } from 'react';
import { buildMatrix } from '../poker/matrix';
import { BANDS, bandOf } from '../poker/onechart';
import { Btn, pct } from './kit';

/** A single colour-shaded chart. Tap a hand, or a colour in the key, to cover it and test yourself. */
export function OneChart({ sel, onSel }: { sel: string; onSel: (h: string) => void }) {
  const cells = useMemo(() => buildMatrix().flat().map((c) => ({ ...c, band: bandOf(c.label) })), []);
  const [covered, setCovered] = useState<ReadonlySet<string>>(new Set());
  const all = covered.size === cells.length;
  const flip = (labels: string[], cover: boolean) => setCovered((old) => { const n = new Set(old); for (const l of labels) if (cover) n.add(l); else n.delete(l); return n; });
  let sofar = 0;

  return (
    <div>
      <p className="mb-2 text-[13px]">Everyone before you folded. The color is the <b>earliest seat</b> you raise from. Brighter means stronger.</p>
      <ul className="mb-3 grid grid-cols-2 gap-1" aria-label="Color key">
        {BANDS.map((b) => {
          const mine = cells.filter((c) => c.band.id === b.id), hidden = mine.every((c) => covered.has(c.label));
          sofar += mine.reduce((n, c) => n + c.combos, 0);
          return (
            <li key={b.id}>
              <button aria-pressed={!hidden} onClick={() => flip(mine.map((c) => c.label), !hidden)}
                className={`flex min-h-11 w-full items-center gap-2 rounded border px-2 py-1 text-left text-[13px] ${hidden ? 'border-dashed border-line opacity-60' : 'border-line'}`}>
                <i className="h-6 w-6 shrink-0 rounded-[2px] border border-line" style={{ background: b.bg }} />
                <span className="flex-1"><b>{b.name}</b><span className={`text-[12px] text-dim ${hidden ? 'block' : 'hidden sm:block'}`}>{hidden ? 'Covered, tap to show' : b.short}</span></span>
                {b.seat && <span className="text-right text-[12px] text-dim"><span className="hidden sm:inline">top </span>{pct(sofar / 1326, 0)}</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mx-auto mb-2 flex max-w-[640px] flex-wrap items-center justify-between gap-2">
        <Btn tone="primary" onClick={() => setCovered(all ? new Set() : new Set(cells.map((c) => c.label)))}>{all ? 'Show all' : 'Cover all and test me'}</Btn>
        {covered.size > 0 && !all && <Btn onClick={() => setCovered(new Set())}>Show all</Btn>}
        <span className="text-[12px] text-dim">Tap any hand to cover or show it</span>
      </div>
      <div role="grid" aria-label="Hand matrix" className="mx-auto grid max-w-[640px] gap-px" style={{ gridTemplateColumns: 'repeat(13, minmax(0,1fr))' }}>
        {cells.map((c) => {
          const off = covered.has(c.label);
          return (
            <button key={c.label} role="gridcell" aria-selected={sel === c.label} aria-label={`${c.label}: ${off ? 'covered' : c.band.name}`}
              onClick={() => { onSel(c.label); flip([c.label], !off); }}
              className={`aspect-square min-w-0 overflow-hidden rounded-[2px] font-mono text-[10px] leading-none sm:text-[13px] ${c.kind === 'pair' ? 'font-bold' : 'font-medium'} ${sel === c.label ? 'relative z-10 outline-2 outline-white' : ''}`}
              style={off ? { background: 'repeating-linear-gradient(45deg,#2b3137 0 3px,#1b1f23 3px 6px)', color: '#d8dbde' } : { background: c.band.bg, color: c.band.fg }}>
              {c.label}
            </button>
          );
        })}
      </div>
      <p className="mx-auto mt-2 max-w-[640px] text-[12px] text-dim">Pairs run down the middle. Same suit (s) is above them, mixed suits (o) below. Your big blind is left out, because nobody opens from there.</p>
    </div>
  );
}
