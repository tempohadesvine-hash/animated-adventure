// Original 8×8 map tiles, one per action. Each differs in pattern as well as colour,
// and the word for the action is always shown next to them.
import type { Action } from '../data/strategy';

export interface TileDef { place: string; verb: string; hint: string; colors: Record<string, string>; grid: readonly string[] }

const GRASS = ['gggggggg', 'gdgggggg', 'dgdgggfg', 'gggggfyf', 'ggggggfg', 'ggdggggg', 'gdgdgggg', 'gggggggg'];
const FIRE = ['rrrrrrrr', 'rrrorrrr', 'rrroorrr', 'rorooror', 'rooyyoor', 'royyyyor', 'roywwyor', 'rroyyorr'];
const WATER = ['bbbbbbbb', 'blllbbbb', 'lbbblbbl', 'bbbbblll', 'bbbbbbbb', 'bblllbbb', 'blbbblbb', 'lbbbbbll'];
const WALL = ['kkkkkkkk', 'sssksssk', 'mmmkmmmk', 'kkkkkkkk', 'sksssksk', 'mkmmmkmk', 'kkkkkkkk', 'sssksssk'];
const SAND = ['aaaaaaaa', 'aaeaaaaa', 'aaaaaaea', 'aaaaaaaa', 'aeaaaaaa', 'aaaaeaaa', 'aaaaaaaa', 'aaeaaaea'];
const CHEST = ['nnnnnnnn', 'nyyyyyyn', 'nyttttyn', 'nyyyyyyn', 'nttkkttn', 'nttkkttn', 'nyttttyn', 'nnnnnnnn'];

export type TileKey = Action | 'check' | 'bet';
export const TILES: Record<TileKey, TileDef> = {
  raise: { place: 'Grass', verb: 'Raise', hint: 'open ground, walk in', colors: { g: '#4f9a4a', d: '#357536', f: '#f3e9c8', y: '#e8b93a' }, grid: GRASS },
  '3bet': { place: 'Fire', verb: '3-bet', hint: 'attack back', colors: { r: '#7c1f1c', o: '#e2622a', y: '#f6b73c', w: '#fff3c4' }, grid: FIRE },
  call: { place: 'Water', verb: 'Call', hint: 'wade in, stay cheap', colors: { b: '#2f6fc0', l: '#9fd0f5' }, grid: WATER },
  jam: { place: 'Treasure', verb: 'All in', hint: 'everything on this one', colors: { n: '#4a2f14', y: '#f2c23c', t: '#a8672a', k: '#1a120a' }, grid: CHEST },
  bet: { place: 'Grass', verb: 'Bet', hint: 'open ground, walk in', colors: { g: '#4f9a4a', d: '#357536', f: '#f3e9c8', y: '#e8b93a' }, grid: GRASS },
  check: { place: 'Sand', verb: 'Check', hint: 'wait for free', colors: { a: '#dcc07a', e: '#a98a45' }, grid: SAND },
  fold: { place: 'Wall', verb: 'Fold', hint: 'blocked, turn back', colors: { k: '#1d2024', s: '#565d66', m: '#444a52' }, grid: WALL },
};

const cache = new Map<TileKey, string>();
/** CSS url() for a tile, drawn as crisp SVG squares. */
export function tileUrl(a: TileKey): string {
  let u = cache.get(a);
  if (!u) {
    const { grid, colors } = TILES[a];
    const px = grid.flatMap((row, y) => [...row].map((c, x) => `<path fill='${colors[c]}' d='M${x} ${y}h1.03v1.03h-1.03z'/>`)).join('');
    u = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' shape-rendering='crispEdges'>${px}</svg>`)}")`;
    cache.set(a, u);
  }
  return u;
}
