import { Fragment, useEffect, useMemo, useState } from 'react';
import { buildMatrix, chenScore, combosFor } from '../poker/matrix';
import {
  ACTIVE_PACK, POSITIONS, SCENARIOS, STACKS, spotUnavailableReason,
  type Action, type Position, type Scenario, type StackDepth,
} from '../data/strategy';
import { EQ_SAMPLES, computeAllEquities, equityProgress, getEquity, onEquity } from './equityCache';
import { Panel, Seg, StatusBadge, Tile, pct } from './kit';
import { OneChart } from './OneChart';
import { bandOf } from '../poker/onechart';
import { useT } from '../i18n';
import { TILES, tileUrl } from './tiles';
import { RANKS } from '../poker/cards';

export interface Spot { pos: Position; stack: StackDepth; scenario: Scenario }

export const ACTION_COLOR: Record<Action, string> = {
  raise: '#86ab9d', jam: '#86ab9d', '3bet': '#a990c2', call: '#5c7d77', fold: 'transparent',
};

export function SpotSelectors({ spot, setSpot }: { spot: Spot; setSpot: (s: Spot) => void }) {
  return (
    <div className="grid gap-2">
      <Seg label="Position" value={spot.pos} onChange={(pos) => setSpot({ ...spot, pos })} options={POSITIONS.map((p) => ({ v: p, label: p }))} />
      <div className="grid gap-2 sm:grid-cols-2">
        <Seg label="Stack depth" value={spot.stack} onChange={(stack) => setSpot({ ...spot, stack })}
          options={STACKS.map((s) => ({ v: s, label: `${s}bb` }))} />
        <Seg label="Scenario" value={spot.scenario} onChange={(scenario) => setSpot({ ...spot, scenario })}
          options={SCENARIOS.map((s) => ({ v: s.id, label: s.name }))} />
      </div>
    </div>
  );
}

type Mode = 'one' | 'strategy' | 'chen' | 'equity';

export function MatrixView({ spot, setSpot, highlight }: { spot: Spot; setSpot: (s: Spot) => void; highlight?: string }) {
  const t = useT();
  const grid = useMemo(buildMatrix, []);
  const [mode, setMode] = useState<Mode>('one');
  const [sel, setSel] = useState<string>(highlight ?? 'AKs');
  const [, tick] = useState(0);
  useEffect(() => { if (highlight) setSel(highlight); }, [highlight]);
  useEffect(() => onEquity(() => tick((n) => n + 1)), []);
  useEffect(() => { if (mode === 'equity') computeAllEquities(); }, [mode]);

  const unavailable = spotUnavailableReason(spot.pos, spot.stack, spot.scenario);
  const decide = (h: string) => (unavailable ? null : ACTIVE_PACK.decide(h, spot.pos, spot.stack, spot.scenario));

  const freq = useMemo(() => {
    const tally: Partial<Record<Action, number>> = {};
    if (!unavailable) for (const c of grid.flat()) { const a = decide(c.label)!; tally[a] = (tally[a] ?? 0) + c.combos; }
    return tally;
  }, [spot, grid]);

  const cellStyle = (h: string) => {
    if (mode === 'chen') {
      const s = chenScore(h);
      const k = Math.max(0, Math.min(1, (s + 1) / 21));
      return { background: `color-mix(in srgb, #86ab9d ${Math.round(k * 85)}%, var(--color-panel2))` };
    }
    if (mode === 'equity') {
      const e = getEquity(h);
      if (e === undefined) return { background: 'var(--color-panel2)' };
      const k = Math.max(0, (e - 0.3) / 0.56);
      return { background: `color-mix(in srgb, #c8a768 ${Math.round(k * 85)}%, var(--color-panel2))` };
    }
    const a = decide(h);
    return a ? { backgroundImage: tileUrl(a), backgroundSize: '100% 100%' } : { background: 'var(--color-panel2)' };
  };

  const map = mode === 'strategy' && !unavailable;
  const one = mode === 'one';
  const selAction = one ? null : decide(sel);
  const band = bandOf(sel);
  const selEq = getEquity(sel);

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_300px]">
      <Panel title="Before the flop · what to do with each hand" right={<StatusBadge status={mode === 'equity' ? 'computed' : mode === 'chen' ? 'approximation' : ACTIVE_PACK.status} />}>
        <div className="mb-3 grid gap-2">
          <Seg label="View" value={mode} onChange={setMode} options={[
            { v: 'one', label: 'One chart' }, { v: 'strategy', label: 'Tile map' }, { v: 'chen', label: 'Chen score' }, { v: 'equity', label: 'Equity vs random' },
          ]} />
          {mode === 'strategy' && <SpotSelectors spot={spot} setSpot={setSpot} />}
        </div>
        {mode === 'one' ? <OneChart sel={sel} onSel={setSel} /> : <>
        {unavailable && mode === 'strategy' && (
          <p className="mb-2 rounded border border-warn/30 bg-warn/5 px-2 py-1.5 font-mono text-[11px] text-warn">{t(unavailable)}</p>
        )}
        {map && (
          <ul className="mb-3 grid gap-2 sm:grid-cols-3" aria-label="What each tile means">
            {(['raise', 'jam', '3bet', 'call', 'fold'] as Action[]).filter((a) => freq[a]).map((a) => (
              <li key={a} className="flex items-center gap-2 text-[13px]">
                <Tile action={a} size={32} />
                <span><b>{t(TILES[a].verb)}</b> <span className="text-dim">{pct(freq[a]! / 1326, 0)} {t('of hands')}</span><br /><span className="text-[12px] text-dim">{t(TILES[a].place)}: {t(TILES[a].hint)}</span></span>
              </li>
            ))}
          </ul>
        )}
        {map && <p className="mx-auto mb-1 max-w-[640px] text-right text-[12px] text-dim">{t('Same suit, above the pairs')} ↗</p>}
        <div role="grid" aria-label="Hand matrix" className="mx-auto grid max-w-[640px] gap-px" style={{ gridTemplateColumns: map ? '16px repeat(13, minmax(0,1fr))' : 'repeat(13, minmax(0,1fr))' }}>
          {map && [' ', ...RANKS].map((r) => <span key={`top${r}`} aria-hidden className="pb-0.5 text-center font-pixel text-[11px] leading-none">{r}</span>)}
          {grid.flat().map((c) => (<Fragment key={c.label}>
            {map && c.col === 0 && <span aria-hidden className="grid place-items-center font-pixel text-[11px] leading-none">{RANKS[c.row]}</span>}
            <button
              role="gridcell"
              aria-label={map ? `${c.label}: ${t(TILES[decide(c.label)!].verb)}` : undefined}
              aria-selected={sel === c.label}
              onClick={() => setSel(c.label)}
              className={`aspect-square min-w-0 overflow-hidden rounded-[2px] font-mono text-[8px] leading-none text-fg transition-[background] duration-300 sm:text-[10px] ${
                sel === c.label ? (map ? 'relative z-10 outline-3 outline-fg' : 'ring-1 ring-fg ring-offset-1 ring-offset-ink') : ''
              } ${c.kind === 'pair' ? 'font-semibold' : ''}`}
              style={cellStyle(c.label)}
            >
              {map ? (c.kind === 'pair' && <i aria-hidden className="mx-auto block h-1/4 w-1/4 rounded-full border border-black/60 bg-white" />) : c.label}
            </button>
          </Fragment>))}
        </div>
        {map && <p className="mx-auto mt-1 max-w-[640px] text-[12px] text-dim">↙ {t('Mixed suits, below the pairs. White dots mark pairs. Tap a tile to name it.')}</p>}
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px] text-dim">
          {mode === 'equity' && <span>{equityProgress() < 1 ? `Computing… ${pct(equityProgress(), 0)}` : `${EQ_SAMPLES} Monte Carlo runouts per hand · ±~1.5%`}</span>}
          {mode === 'chen' && <span>{t('Darker = higher Chen score (−1 … 20)')}</span>}
        </div>
        </>}
      </Panel>

      <Panel title="Hand · {h}" vars={{ h: sel }}>
        {one && (
          <details key={sel} className="mb-3 text-[16px]">
            <summary className="cursor-pointer py-2 font-semibold">{t('Show the answer for {h}', { h: sel })}</summary>
            <p className="flex items-center gap-3"><i className="h-10 w-10 shrink-0 rounded border border-line" style={{ background: band.bg }} /><span>{band.seat ? <>{t('Raise')}: <b>{t(band.name).toLowerCase()}</b></> : <b>{t('Fold from every seat')}</b>}</span></p>
          </details>
        )}
        {selAction && (
          <div className="mb-3 flex items-center gap-3" aria-live="polite">
            <Tile action={selAction} size={56} />
            <p className="text-[20px] leading-tight"><b>{t(TILES[selAction].verb)}</b><br /><span className="text-[13px] text-dim">{sel}, {t(TILES[selAction].hint)}</span></p>
          </div>
        )}
        <dl className="grid grid-cols-2 gap-y-1.5 font-mono text-[12px]">
          <dt className="text-dim">{t('Combos')}</dt><dd>{combosFor(sel).length}</dd>
          <dt className="text-dim">{t('Chen score')}</dt><dd>{chenScore(sel)} <StatusBadge status="approximation" /></dd>
          <dt className="text-dim">{t('Eq. vs random')}</dt><dd>{selEq !== undefined ? <>{pct(selEq)} <StatusBadge status="computed" /></> : <button className="text-acc underline" onClick={() => { setMode('equity'); computeAllEquities(); }}>{t('compute')}</button>}</dd>
        </dl>
        <p className="mt-3 border-t border-line pt-2 text-[11px] leading-relaxed text-dim">
          <b className="text-fg">{t(ACTIVE_PACK.name)}</b> — {t(ACTIVE_PACK.notes)}
        </p>
      </Panel>
    </div>
  );
}
