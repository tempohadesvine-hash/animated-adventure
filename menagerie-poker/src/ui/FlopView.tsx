import { useState } from 'react';
import { type Card, cardId, sameCard } from '../poker/cards';
import { RANGES, advise, equityVsRange, improvingCards, type Advice, type Move } from '../poker/decide';
import { animalBus, useStore } from '../state/store';
import { CardPicker } from './CardPicker';
import { Btn, CardChip, Panel, Seg, StatusBadge, Tile, pct } from './kit';
import { Scanner } from './Scanner';
import { TILES } from './tiles';
import { rich, useT } from '../i18n';

const STREET: Record<number, string> = { 3: 'Flop', 4: 'Turn', 5: 'River' };
interface Result { given: Move; a: Advice; equity: number; err: number; outs: number }

/** Guess first, then see the maths. */
export function FlopView({ hole, setHole }: { hole: Card[]; setHole: (c: Card[]) => void }) {
  const tr = useT();
  const { s } = useStore();
  const [board, setBoardRaw] = useState<Card[]>([{ rank: 'K', suit: 'h' }, { rank: '7', suit: 'h' }, { rank: '2', suit: 'c' }]);
  const [pot, setPot] = useState('6'), [call, setCall] = useState('2');
  const [opps, setOpps] = useState(1), [range, setRange] = useState<string>('normal');
  const [res, setRes] = useState<Result | null>(null), [err, setErr] = useState('');
  const clear = () => { setRes(null); setErr(''); };
  const pickHole = (c: Card[]) => { setHole(c); clear(); };
  const setBoard = (c: Card[]) => { setBoardRaw(c); clear(); };
  const facing = Number(call) > 0, cur = s.session.limit.currency;
  const moves: Move[] = facing ? ['fold', 'call', 'raise'] : ['check', 'bet'];
  const toCome = 5 - board.length;

  const answer = (given: Move) => {
    try {
      const p = Number(pot), c = Number(call || 0);
      if (!(p > 0) || !(c >= 0) || !Number.isFinite(p + c)) throw new Error('Enter the pot as a number above 0.');
      if (c >= p) throw new Error('The pot has to include the bet you are facing, so it is bigger than the amount to call.');
      const e = equityVsRange(hole, board, opps, RANGES.find((r) => r.id === range)!.top, 6000, Date.now() % 1e9);
      const a = advise(e.equity, e.err, p, c, opps);
      setErr(''); setRes({ given, a, ...e, outs: improvingCards(hole, board).length });
      animalBus.emit(a.move === given || a.close ? 'happy' : 'sad');
    } catch (x) { setRes(null); setErr((x as Error).message); }
  };
  const num = 'w-full rounded border border-line bg-panel2 px-2 py-2 font-mono text-[16px]';

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <Panel title="1 · The cards" right={<b className="text-[13px]">{tr(STREET[board.length] ?? 'Pick the flop')}</b>}>
        <Scanner onCards={(t, c) => {
          if (t === 'hand') { pickHole(c); setBoard(board.filter((b) => !c.some((x) => sameCard(x, b)))); }
          else { setBoard(c); setHole(hole.filter((h) => !c.some((x) => sameCard(x, h)))); }
        }} />
        <h3 className="mt-3 mb-1 text-[13px]">{tr('Your two cards')}</h3>
        <div className="mb-2 flex min-h-14 gap-1">{hole.map((c) => <CardChip key={cardId(c)} card={c} />)}</div>
        <CardPicker label="Your cards" keyboard={false} value={hole} onChange={pickHole} max={2} blocked={board} />
        <h3 className="mt-3 mb-1 text-[13px]">{tr('Shared cards: 3 flop, 4 turn, 5 river')}</h3>
        <div className="mb-2 flex min-h-14 gap-1">{board.map((c) => <CardChip key={cardId(c)} card={c} />)}</div>
        <CardPicker label="Shared cards" keyboard={false} value={board} onChange={setBoard} max={5} blocked={hole} />
      </Panel>
      <div className="grid content-start gap-3">
        <Panel title="2 · The money">
          <div className="grid grid-cols-2 gap-2 text-[13px]">
            <label>{tr('Pot now, with their bet ({c})', { c: cur })}<input aria-label="Pot" inputMode="decimal" value={pot} onChange={(e) => { setPot(e.target.value); clear(); }} className={num} /></label>
            <label>{tr('You must add ({c}, 0 if no bet)', { c: cur })}<input aria-label="To call" inputMode="decimal" value={call} onChange={(e) => { setCall(e.target.value); clear(); }} className={num} /></label>
          </div>
          <div className="mt-3 mb-1 text-[13px]">{tr('Opponents still in')}</div>
          <Seg label="Opponents still in" value={opps} onChange={(v) => { setOpps(v); clear(); }} options={[1, 2, 3, 4].map((n) => ({ v: n, label: String(n) }))} />
          <div className="mt-3 mb-1 text-[13px]">{tr('What hands do they play?')}</div>
          <Seg label="Opponent hands" value={range} onChange={(v) => { setRange(v); clear(); }} options={RANGES.map((r) => ({ v: r.id as string, label: r.top < 1 ? `${tr(r.name)} ${r.top * 100}%` : r.name }))} />
        </Panel>
        <Panel title="3 · What would you do?">
          <div className="flex flex-wrap gap-2">
            {moves.map((m) => (
              <button key={m} onClick={() => answer(m)} aria-pressed={res?.given === m}
                className={`flex min-w-24 flex-1 items-center justify-center gap-2 rounded border bg-panel2 px-3 py-3 text-[16px] font-semibold ${res?.given === m ? 'border-fg' : 'border-line'}`}>
                <Tile action={m} size={28} />{tr(TILES[m].verb)}
              </button>
            ))}
          </div>
          {err && <p role="alert" className="mt-2 text-[13px] text-bad">{tr(err)}</p>}
          {res && (
            <div className="fade-up mt-4" role="status">
              <div className="flex items-center gap-3">
                <Tile action={res.a.move} size={56} />
                <p className="text-[22px] leading-tight"><b>{tr(TILES[res.a.move].verb)}</b><br /><span className="text-[13px] text-dim">{res.given === res.a.move ? tr('That matches your pick.') : res.a.close ? tr('Close call, so your pick is fine too.') : tr('You picked: {m}.', { m: tr(TILES[res.given].verb).toLowerCase() })}</span></p>
              </div>
              <Bar label={tr('Your chance to win')} v={res.equity} color="var(--color-acc)" />
              {facing && <Bar label={tr('Chance you need to call')} v={res.a.need} color="var(--color-warn)" />}
              <Bar label={tr(facing ? 'Strong enough to raise' : 'Strong enough to bet')} v={Math.max(res.a.strong, res.a.need)} color="var(--color-dim)" />
              <ul className="mt-3 grid gap-1.5 text-[13px]">
                {facing && <li>{tr('Price')}: {call} ÷ ({pot} + {call}) = <b>{pct(res.a.need, 0)}</b>.</li>}
                {facing && <li>{rich(tr("A call is worth about **{v}** on average, if there's no more betting.", { v: `${res.a.callValue < 0 ? '−' : '+'}${cur}${Math.abs(res.a.callValue).toFixed(2)}` }))}</li>}
                {!facing && <li>{tr('Checking is free, so folding is never right here.')}</li>}
                {toCome > 0 && <li>{rich(tr("**{n}** unseen cards give you a better kind of hand. Quick guess: {n} × {k} = about {p}% to hit. Hitting doesn't always win.", { n: res.outs, k: toCome * 2, p: Math.min(100, res.outs * toCome * 2) }))}</li>}
              </ul>
              <p className="mt-3 text-[12px] text-dim"><StatusBadge status="computed" /> {tr('6,000 random finishes, ±{e}.', { e: pct(res.err) })} <StatusBadge status="approximation" /> {tr("The move is a rule of thumb. It leaves out bluffs, position and later bets, and isn't GTO.")}</p>
              <div className="mt-2"><Btn onClick={clear}>Hide the answer</Btn></div>
            </div>
          )}
          <p className="mt-3 border-t border-line pt-2 text-[12px] text-dim">{tr('For practice and finished hands. In a live game, use it only if everyone at the table agrees. Your loss limit is {l}, set in History.', { l: cur + s.session.limit.maxLoss })}</p>
        </Panel>
      </div>
    </div>
  );
}

function Bar({ label, v, color }: { label: string; v: number; color: string }) {
  return (
    <div className="mt-2 text-[13px]">
      <div className="flex justify-between"><span>{label}</span><b>{pct(v, 0)}</b></div>
      <div className="h-2.5 rounded bg-panel2"><div className="h-full rounded" style={{ width: pct(Math.min(1, v)), background: color }} /></div>
    </div>
  );
}
