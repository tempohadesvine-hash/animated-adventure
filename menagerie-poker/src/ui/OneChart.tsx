import { Fragment, useMemo, useState } from 'react';
import { RANKS } from '../poker/cards';
import { useStore } from '../state/store';
import { buildMatrix } from '../poker/matrix';
import { BANDS, bandOf } from '../poker/onechart';
import { rich, useT } from '../i18n';
import { Btn, pct } from './kit';

/** A single colour-shaded chart. Tap a hand, or a colour in the key, to cover it and test yourself. */
export function OneChart({ sel, onSel }: { sel: string; onSel: (h: string) => void }) {
  const t = useT();
  const { s, d } = useStore(), emoji = s.settings.emoji;
  const cells = useMemo(() => buildMatrix().flat().map((c) => ({ ...c, band: bandOf(c.label) })), []);
  const [covered, setCovered] = useState<ReadonlySet<string>>(new Set());
  const all = covered.size === cells.length;
  const flip = (labels: string[], cover: boolean) => setCovered((old) => { const n = new Set(old); for (const l of labels) if (cover) n.add(l); else n.delete(l); return n; });
  let sofar = 0;

  return (
    <div>
      <p className="mb-2 text-[13px]">{rich(t('Everyone before you folded. The color is the **earliest seat** you raise from. Brighter means stronger.'))}</p>
      <ul className="mb-3 grid grid-cols-2 gap-1" aria-label={t('Color key')}>
        {BANDS.map((b) => {
          const mine = cells.filter((c) => c.band.id === b.id), hidden = mine.every((c) => covered.has(c.label));
          sofar += mine.reduce((n, c) => n + c.combos, 0);
          return (
            <li key={b.id}>
              <button aria-pressed={!hidden} onClick={() => flip(mine.map((c) => c.label), !hidden)}
                className={`flex min-h-11 w-full items-center gap-2 rounded border px-2 py-1 text-left text-[13px] ${hidden ? 'border-dashed border-line opacity-60' : 'border-line'}`}>
                <i className="grid h-7 w-7 shrink-0 place-items-center rounded-[2px] border border-line text-[15px] not-italic" style={{ background: b.bg }} aria-hidden>{emoji && b.emoji}</i>
                <span className="flex-1"><b>{t(b.name)}</b><span className={`text-[12px] text-dim ${hidden ? 'block' : 'hidden sm:block'}`}>{t(hidden ? 'Covered, tap to show' : b.short)}</span></span>
                {b.seat && <span className="text-right text-[12px] text-dim">{pct(sofar / 1326, 0)}</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mx-auto mb-2 flex max-w-[640px] flex-wrap items-center justify-between gap-2">
        <Btn tone="primary" onClick={() => setCovered(all ? new Set() : new Set(cells.map((c) => c.label)))}>{all ? 'Show all' : 'Cover all and test me'}</Btn>
        {covered.size > 0 && !all && <Btn onClick={() => setCovered(new Set())}>Show all</Btn>}
        <Btn onClick={() => d({ t: 'settings', patch: { emoji: !emoji } })}>{emoji ? 'Show hand names' : 'Show emoji'}</Btn>
        <span className="text-[12px] text-dim">{t('Tap any hand to cover or show it')}</span>
      </div>
      <div role="grid" aria-label="Hand matrix" className="mx-auto grid max-w-[640px] gap-px" style={{ gridTemplateColumns: `${emoji ? '16px ' : ''}repeat(13, minmax(0,1fr))` }}>
        {emoji && [' ', ...RANKS].map((r) => <span key={`top${r}`} aria-hidden className="pb-0.5 text-center font-pixel text-[11px] leading-none">{r}</span>)}
        {cells.map((c) => {
          const off = covered.has(c.label);
          return (
            <Fragment key={c.label}>
            {emoji && c.col === 0 && <span aria-hidden className="grid place-items-center font-pixel text-[11px] leading-none">{RANKS[c.row]}</span>}
            <button role="gridcell" aria-selected={sel === c.label} aria-label={`${c.label}: ${t(off ? 'covered' : c.band.name)}`}
              onClick={() => { onSel(c.label); flip([c.label], !off); }}
              className={`aspect-square min-w-0 overflow-hidden rounded-[2px] font-mono text-[10px] leading-none sm:text-[13px] ${c.kind === 'pair' ? 'font-bold' : 'font-medium'} ${sel === c.label ? 'relative z-10 outline-2 outline-white' : ''}`}
              style={off ? { background: 'repeating-linear-gradient(45deg,#2b3137 0 3px,#1b1f23 3px 6px)', color: '#d8dbde' } : { background: c.band.bg, color: c.band.fg }}>
              {!emoji ? c.label : off ? '?' : <span className={`text-[13px] sm:text-[22px] ${c.band.seat ? '' : 'opacity-35'}`}>{c.band.emoji}</span>}
            </button>
            </Fragment>
          );
        })}
      </div>
      <p className="mx-auto mt-2 max-w-[640px] text-[12px] text-dim">{t('Pairs run down the middle. Same suit (s) is above them, mixed suits (o) below. The big blind is left out, because nobody opens from there.')}</p>
    </div>
  );
}
