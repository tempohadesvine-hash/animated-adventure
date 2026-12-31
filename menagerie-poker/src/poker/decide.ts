// Flop, turn and river maths: equity against a chosen range, the price of a call, and a simple rule.
import { type Card, cardId, fullDeck, handLabel, makeRng, sameCard } from './cards';
import { evaluate } from './evaluator';
import { ALL_HANDS, chenScore, combosFor } from './matrix';

export type Move = 'fold' | 'call' | 'raise' | 'check' | 'bet';
export const RANGES = [
  { id: 'any', name: 'Any two', top: 1 }, { id: 'loose', name: 'Loose', top: 0.5 },
  { id: 'normal', name: 'Normal', top: 0.25 }, { id: 'tight', name: 'Tight', top: 0.1 },
] as const;

/** Labels in roughly the best `top` share of the 1,326 combos, ranked by Chen score. */
export function topHands(top: number): Set<string> {
  const out = new Set<string>();
  let n = 0;
  for (const h of [...ALL_HANDS].sort((a, b) => chenScore(b) - chenScore(a))) {
    if (n >= top * 1326) break;
    out.add(h); n += combosFor(h).length;
  }
  return out;
}

/** Monte Carlo share of the pot against opponents who each hold a hand from the top `top` share. */
export function equityVsRange(hero: Card[], board: Card[], opponents: number, top: number, samples = 6000, seed = 1) {
  const used = [...hero, ...board];
  if (hero.length !== 2) throw new Error('Pick your two cards.');
  if (board.length < 3 || board.length > 5) throw new Error('Pick 3 cards for the flop, 4 for the turn or 5 for the river.');
  if (new Set(used.map(cardId)).size !== used.length) throw new Error('The same card is picked twice.');
  const rest = fullDeck().filter((c) => !used.some((u) => sameCard(u, c)));
  const labels = topHands(top), rng = makeRng(seed), pairs: [number, number][] = [];
  for (let i = 0; i < rest.length; i++) for (let j = i + 1; j < rest.length; j++) if (labels.has(handLabel(rest[i], rest[j]))) pairs.push([i, j]);
  let sum = 0, sq = 0;
  for (let n = 0; n < samples; n++) {
    const taken = new Set<number>(), villains: Card[][] = [];
    while (villains.length < opponents) {
      const [i, j] = pairs[Math.floor(rng() * pairs.length)];
      if (taken.has(i) || taken.has(j)) { if (rng() < 0.02) { taken.clear(); villains.length = 0; } continue; }
      taken.add(i).add(j); villains.push([rest[i], rest[j]]);
    }
    const run = board.slice();
    while (run.length < 5) { const k = Math.floor(rng() * rest.length); if (!taken.has(k)) { taken.add(k); run.push(rest[k]); } }
    const me = evaluate([...hero, ...run]), them = villains.map((v) => evaluate([...v, ...run])), best = Math.max(...them);
    const share = me > best ? 1 : me === best ? 1 / (1 + them.filter((s) => s === best).length) : 0;
    sum += share; sq += share * share;
  }
  const equity = sum / samples;
  return { equity, err: 1.96 * Math.sqrt(Math.max(0, sq / samples - equity * equity) / samples) };
}

/** 0 high card … 8 straight flush. Fewer than five cards can only hold pairs, trips or quads. */
function category(cards: Card[]): number {
  if (cards.length >= 5) return Math.floor(evaluate(cards) / 16 ** 5);
  const n = Object.values(cards.reduce<Record<string, number>>((m, c) => ({ ...m, [c.rank]: (m[c.rank] ?? 0) + 1 }), {})).sort((a, b) => b - a);
  return n[0] === 4 ? 7 : n[0] === 3 ? 3 : n[0] === 2 ? (n[1] === 2 ? 2 : 1) : 0;
}
/** Unseen cards that give you a better kind of hand, not counting ones that only improve the shared board. */
export function improvingCards(hero: Card[], board: Card[]): Card[] {
  if (board.length > 4) return [];
  const used = [...hero, ...board], now = category(used), shared = category(board);
  // The card has to help you by more than it helps the board, or everyone gets the same boost.
  return fullDeck().filter((c) => !used.some((u) => sameCard(u, c)) && category([...used, c]) - now > category([...board, c]) - shared);
}

export interface Advice { move: Move; need: number; strong: number; callValue: number; close: boolean }
/**
 * pot = everything in the middle now, including the bet you face. toCall = what you must add (0 = nobody bet).
 * Call when equity beats the price. Bet or raise when equity is well above an even share. A rule of thumb, not a solver.
 */
export function advise(equity: number, err: number, pot: number, toCall: number, opponents: number): Advice {
  const need = toCall > 0 ? toCall / (pot + toCall) : 0, strong = 1.3 / (opponents + 1);
  const move: Move = toCall > 0 ? (equity >= Math.max(strong, need) ? 'raise' : equity >= need ? 'call' : 'fold') : equity >= strong ? 'bet' : 'check';
  const lines = toCall > 0 ? [need, Math.max(strong, need)] : [strong];
  return { move, need, strong, callValue: equity * (pot + toCall) - toCall, close: lines.some((l) => Math.abs(equity - l) <= err + 0.02) };
}
