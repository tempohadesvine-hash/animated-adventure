import { describe, expect, it } from 'vitest';
import { parseCard } from '../src/poker/cards';
import { advise, equityVsRange, improvingCards, topHands } from '../src/poker/decide';
import { ALL_HANDS, combosFor } from '../src/poker/matrix';
import { BANDS, bandOf } from '../src/poker/onechart';
import { ACTIVE_PACK } from '../src/data/strategy';
import { readCards } from '../src/ui/Scanner';
const c = (s: string) => s.split(' ').map(parseCard);

describe('after the flop', () => {
  it('knows the nuts and a drawing-dead hand on the river', () => {
    expect(equityVsRange(c('Ah Kh'), c('Qh Jh Th 2c 3d'), 3, 1, 300).equity).toBe(1);
    expect(equityVsRange(c('2c 3d'), c('Ah Kh Qh Jh Th'), 1, 1, 300).equity).toBe(0.5);
  });
  it('puts a nut flush draw with overcards in a sensible band', () => {
    const e = equityVsRange(c('Ah Qh'), c('Kh 7h 2c'), 1, 1, 8000).equity;
    expect(e).toBeGreaterThan(0.62); expect(e).toBeLessThan(0.76);
  });
  it('is worth less against a tighter range', () => {
    const f = (t: number) => equityVsRange(c('9c 9d'), c('Kh 7h 2c'), 1, t, 6000).equity;
    expect(f(0.1)).toBeLessThan(f(1));
  });
  it('builds ranges of about the right size', () => {
    for (const t of [0.1, 0.25, 0.5]) {
      const n = [...topHands(t)].reduce((a, h) => a + combosFor(h).length, 0) / 1326;
      expect(Math.abs(n - t)).toBeLessThan(0.02);
    }
    expect(topHands(0.1).has('AA')).toBe(true); expect(topHands(0.5).has('72o')).toBe(false);
  });
  it('rejects bad boards', () => {
    expect(() => equityVsRange(c('Ah Kh'), c('2c 3c'), 1, 1)).toThrow(/3 cards/);
    expect(() => equityVsRange(c('Ah Kh'), c('Ah 3c 4c'), 1, 1)).toThrow(/twice/);
  });
  it('counts improving cards: 9 hearts plus 6 that pair an ace or queen', () => {
    expect(improvingCards(c('Ah Qh'), c('Kh 7h 2c'))).toHaveLength(15);
    expect(improvingCards(c('8s 7s'), c('Kh 7h 2c'))).toHaveLength(5); // two sevens, three eights; not kings or twos
    expect(improvingCards(c('Ah Qh'), c('Kh 7h 2c 3d 4d'))).toHaveLength(0);
  });
  it('applies the price of a call', () => {
    expect(advise(0.3, 0.01, 6, 2, 1)).toMatchObject({ move: 'call', need: 0.25 });
    expect(advise(0.2, 0.01, 6, 2, 1).move).toBe('fold');
    expect(advise(0.8, 0.01, 6, 2, 1).move).toBe('raise');
    expect(advise(0.05, 0.01, 6, 0, 1).move).toBe('check');
    expect(advise(0.8, 0.01, 6, 0, 1).move).toBe('bet');
    expect(advise(0.3, 0.01, 6, 2, 1).callValue).toBeCloseTo(0.4);
  });
  it('cleans up scanned cards', () => {
    expect(readCards({ cards: ['Ah', '10d', 'Ah', 'Zz', 5] })).toEqual(c('Ah Td'));
    expect(readCards(null)).toEqual([]);
  });
});

describe('one chart', () => {
  it('gives the same answer as every seat chart, so one chart really is enough', () => {
    for (const h of ALL_HANDS) for (const [i, b] of BANDS.entries()) if (b.seat)
      expect(ACTIVE_PACK.decide(h, b.seat, 100, 'RFI') === 'raise', `${h} ${b.seat}`).toBe(BANDS.indexOf(bandOf(h)) <= i);
  });
});
