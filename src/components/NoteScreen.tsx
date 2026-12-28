import { useState } from 'react';
import { writeNote } from '../lib/note';
import type { CartItem, Tone } from '../types';

type Props = { item: CartItem; name: string; remembered: boolean; onSave: (item: CartItem) => void; onBack: () => void };

const TONES: Tone[] = ['Playful', 'Warm', 'Respectful'];

export function NoteScreen({ item, name, remembered, onSave, onBack }: Props) {
  const [tone, setTone] = useState(item.tone);
  const [note, setNote] = useState(item.note);
  const [asking, setAsking] = useState<Tone | null>(null); // confirm before replacing the shopper's own edits

  const use = (next: Tone) => {
    setTone(next);
    setNote(writeNote(item.request, next, name));
    setAsking(null);
  };
  const pick = (next: Tone) => {
    if (next === tone) return;
    if (note !== writeNote(item.request, tone, name)) setAsking(next);
    else use(next);
  };

  return (
    <section className="card space-y-4">
      <div>
        <p className="hint">{item.product.name}</p>
        <h1 className="text-lg font-semibold">{name ? `A note for ${name}` : 'Your note'}</h1>
        {remembered && <p className="hint">Started in the tone you used for {name} last time.</p>}
      </div>
      <textarea
        aria-label="Gift note" rows={5} value={note} onChange={e => setNote(e.target.value)}
        className="w-full resize-none rounded-xl border border-line bg-note px-4 py-3 text-[15px] leading-relaxed focus:border-brand focus:outline-none"
      />
      <div className="flex gap-2">
        {TONES.map(t => (
          <button key={t} type="button" aria-pressed={t === tone} className={`chip ${t === tone ? 'chip-on' : ''}`} onClick={() => pick(t)}>{t}</button>
        ))}
      </div>
      {asking && (
        <p className="hint rounded-lg bg-note px-3 py-2">
          Replace your edits with a {asking.toLowerCase()} draft?{' '}
          <button type="button" className="link mr-3" onClick={() => use(asking)}>Replace</button>
          <button type="button" className="link" onClick={() => setAsking(null)}>Keep mine</button>
        </p>
      )}
      <button type="button" className="btn w-full" disabled={!note.trim() || !!asking} onClick={() => onSave({ ...item, note, tone })}>Add to cart</button>
      <button type="button" className="link block w-full text-center" onClick={onBack}>Back</button>
    </section>
  );
}
