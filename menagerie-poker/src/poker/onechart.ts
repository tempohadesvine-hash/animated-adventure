// One chart to memorise: for each hand, the earliest seat that opens it at 100bb.
import { ACTIVE_PACK, type Position, type StrategyPack } from '../data/strategy';

export interface Band { id: string; seat: Position | null; name: string; short: string; emoji: string; bg: string; fg: string }
/** Brightness falls step by step, so the order still reads without colour. */
export const BANDS: Band[] = [
  { id: 'any', seat: 'UTG', name: 'Any seat', short: 'the strongest hands', emoji: '👑', bg: '#ffe066', fg: '#14110a' },
  { id: 'mp', seat: 'MP', name: 'Middle seat or later', short: 'not the first seat', emoji: '⭐', bg: '#ff9f45', fg: '#14110a' },
  { id: 'co', seat: 'CO', name: 'Cutoff or later', short: 'cutoff, button, small blind', emoji: '✂️', bg: '#e8606b', fg: '#14070a' },
  { id: 'sb', seat: 'SB', name: 'Button or small blind', short: 'the last two', emoji: '🤝', bg: '#9148ad', fg: '#ffffff' },
  { id: 'btn', seat: 'BTN', name: 'Button only', short: 'you act last after the flop', emoji: '🔘', bg: '#3f56a8', fg: '#ffffff' },
  { id: 'fold', seat: null, name: 'Fold', short: 'from every seat', emoji: '💤', bg: '#1b1f23', fg: '#8b9198' },
];

export function bandOf(hand: string, pack: StrategyPack = ACTIVE_PACK): Band {
  return BANDS.find((b) => b.seat && pack.decide(hand, b.seat, 100, 'RFI') === 'raise') ?? BANDS[BANDS.length - 1];
}
