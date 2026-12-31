import { useEffect, useRef, useState } from 'react';
import { rich, useT } from '../i18n';
import { useStore } from '../state/store';
import { Btn } from './kit';

type Go = 'matrix' | 'flop' | 'history';
interface Lesson { id: string; title: string; body: string[]; ask: string; choices: string[]; right: number; why: string; go: Go }
export const LESSONS: Lesson[] = [
  { id: 'chart', title: 'Read the chart', go: 'matrix', right: 1, choices: ['QJs', 'QJo', 'JJ'],
    body: ['Each square is a starting hand. **AKs** means ace and king of the same suit. **AKo** means different suits. **AA** is a pair.', 'Pairs run down the middle. Same suit is above them, mixed suits are below.'],
    ask: 'You hold a queen and a jack of different suits. Which square?', why: "The o means mixed suits, so it's QJo." },
  { id: 'seat', title: 'Know your seat', go: 'matrix', right: 2, choices: ['First seat (UTG)', 'Cutoff (CO)', 'Button (BTN)'],
    body: ['Before the flop, the order is: first seat (UTG), middle (MP), cutoff (CO), button (BTN), small blind (SB), big blind (BB).', 'After the flop the **button acts last**. Acting last means you see what others do first, so you can play more hands.'],
    ask: 'Which seat can open the most hands?', why: 'The button acts last after the flop, so it opens the widest.' },
  { id: 'memo', title: 'Memorize one chart', go: 'matrix', right: 0, choices: ['Fold', 'Raise', 'All in'],
    body: ['The color is the earliest seat you raise from. Yellow is any seat. Orange, red, purple and blue need later seats. Dark means fold.', 'Learn one color at a time. Tap a color in the key to cover it, name its hands, then tap to check.'],
    ask: 'A purple hand, and you sit in the first seat. What do you do?', why: 'Purple waits for the button or small blind. Any earlier, you fold it.' },
  { id: 'outs', title: 'Count your outs', go: 'flop', right: 1, choices: ['9%', '18%', '36%'],
    body: ['Outs are unseen cards that improve your hand. With four hearts you need one more, and 13 − 4 = **9** hearts are left.', "On the flop, multiply outs by 4. On the turn, multiply by 2. That's roughly your chance to hit."],
    ask: '9 outs on the turn. About what chance?', why: 'One card to come, so 9 × 2 = 18%.' },
  { id: 'price', title: 'Price a call', go: 'flop', right: 1, choices: ['20%', '25%', '33%'],
    body: ['Divide what you must add by the pot after you add it. The pot is $6 with their bet in it and you add $2: 2 ÷ 8 = **25%**.', "If your chance to win is above the price, call. If it's below, fold. If nobody bet, checking is free."],
    ask: 'The pot is $15 with their bet in it. You must add $5. What chance do you need?', why: '5 ÷ (15 + 5) = 25%.' },
  { id: 'limit', title: 'Set your limit first', go: 'history', right: 0, choices: ['Stop for today', 'Add a little more', 'Play bigger hands'],
    body: ['Pick the most you can lose before you play, and stop when you reach it. The app starts at **{l}** and warns you at 75%.', 'Good play still loses often. Never add money to win back a loss.'],
    ask: 'You hit your limit, but you feel close to winning it back. What now?', why: "The next cards don't know what you lost. Stopping is the plan working." },
];

export function Tutorials({ onClose, onGo }: { onClose: () => void; onGo: (t: Go) => void }) {
  const t = useT(), { s, d } = useStore();
  const [at, setAt] = useState<number | null>(null), [pick, setPick] = useState<number | null>(null);
  const done = s.settings.learned, box = useRef<HTMLDivElement>(null), L = at === null ? null : LESSONS[at];
  const show = (i: number | null) => { setAt(i); setPick(null); box.current?.scrollTo?.(0, 0); };
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null; box.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); back?.focus?.(); };
  }, []);
  const answer = (i: number) => {
    setPick(i);
    if (i === L!.right && !done.includes(L!.id)) d({ t: 'settings', patch: { learned: [...done, L!.id] } });
  };
  const n = LESSONS.filter((l) => done.includes(l.id)).length;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-3" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={box} role="dialog" aria-modal="true" aria-label={t('Tutorials')} tabIndex={-1} className="max-h-full w-full max-w-lg overflow-auto rounded-md border border-line bg-panel p-4 text-[16px] outline-none">
        <div className="mb-3 flex items-center justify-between gap-2"><h2 className="text-[22px] font-semibold">{L ? t(L.title) : t('Tutorials')}</h2><Btn onClick={onClose}>Close</Btn></div>
        {!L ? (
          <>
            <p className="mb-2 text-[13px] text-dim">{t('{a} of {b} done', { a: n, b: LESSONS.length })}</p>
            <ol className="grid gap-2">{LESSONS.map((l, i) => (
              <li key={l.id}><button onClick={() => show(i)} className="flex min-h-12 w-full items-center gap-3 rounded border border-line bg-panel2 px-3 text-left">
                <span className="font-pixel text-[14px] text-warn">{i + 1}</span><span className="flex-1">{t(l.title)}</span>{done.includes(l.id) && <span className="text-[13px] text-acc">✓ {t('Done')}</span>}
              </button></li>))}</ol>
          </>
        ) : (
          <>
            {L.body.map((b) => <p key={b} className="mb-3 leading-relaxed">{rich(t(b, { l: s.session.limit.currency + s.session.limit.maxLoss }))}</p>)}
            <p className="mt-4 mb-2 font-semibold">{t(L.ask)}</p>
            <div className="grid gap-2">{L.choices.map((c, i) => (
              <button key={c} onClick={() => answer(i)} aria-pressed={pick === i}
                className={`min-h-12 rounded border bg-panel2 px-3 text-left ${pick === i ? (i === L.right ? 'border-acc text-acc' : 'border-bad text-bad') : 'border-line'}`}>{/^[A-Z]{2}[so]?$|^\d/.test(c) ? c : t(c)}</button>))}</div>
            <p role="status" className="mt-3 min-h-6">{pick !== null && <><b>{t(pick === L.right ? 'Right.' : 'Not quite.')}</b> {pick === L.right && t(L.why)}</>}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Btn onClick={() => show(null)}>Back to the lessons</Btn>
              <Btn onClick={() => { onGo(L.go); onClose(); }}>Try it in the app</Btn>
              {at! < LESSONS.length - 1 && <Btn tone="primary" onClick={() => show(at! + 1)}>Next lesson</Btn>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
