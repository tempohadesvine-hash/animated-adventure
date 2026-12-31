import { useEffect, useRef, useState } from 'react';
import { type Card, cardId, parseCard } from '../poker/cards';
import { useT } from '../i18n';
import { Btn } from './kit';

type Sample = { json: (input: string, opts: object) => Promise<unknown>; limits: () => Promise<{ images?: unknown }> };
type Target = 'hand' | 'board';
const PROMPT = `Read the playing cards that are face up in this photo, left to right. Reply with JSON only: {"cards":["Ah","Td"]}. Rank is one of A K Q J T 9 8 7 6 5 4 3 2 (T is ten). Suit is c, d, h or s. Leave out any card you cannot read for certain. If there are none, use an empty list.`;

/** Turns the reply into cards. Anything unreadable or repeated is dropped. */
export function readCards(reply: unknown): Card[] {
  const list = (reply as { cards?: unknown })?.cards, seen = new Set<string>(), out: Card[] = [];
  for (const x of Array.isArray(list) ? list : []) {
    try { const c = parseCard(String(x).replace(/^10/, 'T')); if (!seen.has(cardId(c))) { seen.add(cardId(c)); out.push(c); } } catch { /* not a card */ }
  }
  return out;
}

async function shrink(src: HTMLVideoElement | ImageBitmap, w: number, h: number): Promise<Blob> {
  const k = Math.min(1, 1400 / Math.max(w, h)), c = document.createElement('canvas');
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  c.getContext('2d')!.drawImage(src, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('No picture'))), 'image/jpeg', 0.88));
}

export function Scanner({ onCards }: { onCards: (t: Target, c: Card[]) => void }) {
  const t = useT();
  const [sample, setSample] = useState<Sample | null>(null);
  const [live, setLive] = useState<Target | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const video = useRef<HTMLVideoElement>(null), stream = useRef<MediaStream | null>(null), file = useRef<HTMLInputElement>(null), target = useRef<Target>('hand'), alive = useRef(true);
  const stop = () => { stream.current?.getTracks().forEach((x) => x.stop()); stream.current = null; if (alive.current) setLive(null); };

  useEffect(() => {
    alive.current = true;
    const use = (window as unknown as { claude?: { use?: (n: string) => Promise<Sample | null> } }).claude?.use;
    use?.('sample').then(async (s) => { if (s && (await s.limits()).images && alive.current) setSample(() => s); }).catch(() => {});
    return () => { alive.current = false; stop(); };
  }, []);
  useEffect(() => { if (live && video.current && stream.current) { video.current.srcObject = stream.current; void video.current.play().catch(() => {}); } }, [live]);

  const open = async (side: Target) => {
    target.current = side; setMsg('');
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 } } });
      if (!alive.current) { s.getTracks().forEach((x) => x.stop()); return; }
      stream.current = s; setLive(side);
    } catch { setMsg(t('The live camera is not available here. Take or choose a photo instead.')); }
  };
  const read = async (photo: Blob) => {
    setBusy(true); setMsg(t('Reading the cards…'));
    try {
      const side = target.current, cards = readCards(await sample!.json(PROMPT, { images: [photo], modelTier: 'default', cache: false })).slice(0, side === 'hand' ? 2 : 5);
      if (!alive.current) return;
      if (!cards.length) setMsg(t('I could not read any cards. Try again closer, with less glare.'));
      else { onCards(side, cards); setMsg(t('Read {c}. Check them, and tap the grid to fix any mistake.', { c: cards.map(cardId).join(' ') })); }
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (alive.current) setMsg(t(code === 'rate_limited' ? 'Too many scans for now. Wait a bit or tap the cards in.' : code === 'not_granted' ? 'Scanning needs your permission to ask Claude. You can still tap the cards in.' : 'The scan did not work. Try again or tap the cards in.'));
    } finally { if (alive.current) setBusy(false); }
  };
  const snap = async () => { const v = video.current; if (!v?.videoWidth) return; const p = await shrink(v, v.videoWidth, v.videoHeight); stop(); await read(p); };
  const chosen = async (f?: File) => { if (!f) return; try { const b = await createImageBitmap(f); await read(await shrink(b, b.width, b.height)); } catch { setMsg(t('That picture would not open. Try a JPEG or PNG.')); } };

  if (!sample) return <p className="text-[12px] text-dim">{t('Card scanning works when you open this app in Claude. Here, tap the cards in below.')}</p>;
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-2">
        <Btn tone="primary" disabled={busy || !!live} onClick={() => open('hand')}>Scan my cards</Btn>
        <Btn tone="primary" disabled={busy || !!live} onClick={() => open('board')}>Scan the board</Btn>
      </div>
      {live && (
        <div className="grid gap-2">
          <video ref={video} playsInline muted className="w-full max-w-[480px] rounded border border-acc" aria-label="Live camera" />
          <p className="text-[12px] text-warn">{t(live === 'hand' ? 'Camera is on. Fit your two cards in the picture.' : 'Camera is on. Fit the shared cards in the picture.')}</p>
          <div className="flex gap-2"><Btn tone="primary" onClick={() => void snap()}>Take photo</Btn><Btn onClick={stop}>Turn camera off</Btn></div>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2 text-[12px] text-dim">
        <Btn disabled={busy} onClick={() => { target.current = 'hand'; file.current?.click(); }}>Take or choose a photo: my cards</Btn>
        <Btn disabled={busy} onClick={() => { target.current = 'board'; file.current?.click(); }}>Take or choose a photo: board</Btn>
        <input ref={file} type="file" accept="image/*" capture="environment" hidden aria-label="Card photo" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; void chosen(f); }} />
      </div>
      <p role="status" className="min-h-4 text-[12px]">{msg}</p>
      <p className="text-[12px] text-dim">{t('Photos go to Claude to be read, which counts toward your usage. The app does not save them.')}</p>
    </div>
  );
}
