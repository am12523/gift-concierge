import { useState } from 'react';
import type { CartItem, Person } from '../types';
import type { GiftMemory } from '../useGiftMemory';
import { recipientName } from '../lib/note';
import { Arrival } from './Picks';
import { ProductIcon, money } from './ui';

type Props = {
  item: CartItem;
  person: Person | undefined;
  memory: GiftMemory;
  onEditNote: () => void;
  onBack: () => void;
  onManage: (p: Person) => void;
  onNextVisit: (p: Person) => void;
};

export function CartScreen({ item, person, memory, onEditNote, onBack, onManage, onNextVisit }: Props) {
  const { product } = item;
  return (
    <div className="space-y-4">
      <section className="card space-y-3">
        <h1 className="text-lg font-semibold">Your cart</h1>
        <div className="flex gap-3">
          <ProductIcon product={product} />
          <div className="space-y-1">
            <h2 className="text-sm font-semibold leading-snug">{product.name}</h2>
            <p className="text-sm font-bold">{money(product.price)}</p>
            <Arrival product={product} />
          </div>
        </div>
        <div className="border-t border-line pt-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold">Your note</p>
            <button type="button" className="link" onClick={onEditNote}>Edit</button>
          </div>
          <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{item.note}</p>
        </div>
      </section>
      <SaveGift item={item} person={person} memory={memory} onManage={onManage} onNextVisit={onNextVisit} />
      <button type="button" className="link block w-full text-center" onClick={onBack}>Back to picks</button>
    </div>
  );
}

function SaveGift({ item, person, memory, onManage, onNextVisit }: Omit<Props, 'onEditNote' | 'onBack'>) {
  const { product, request, tone } = item;
  const [status, setStatus] = useState<'asking' | 'saved' | 'declined'>('asking');
  const [name, setName] = useState(recipientName(request));
  const [relation, setRelation] = useState(request.relation);

  if (!memory.on) return <p className="card hint">Gift memory is off, so this gift won't be remembered.</p>;
  if (item.memoryPaused) return <p className="card hint">You paused gift memory for this search, so this gift won't be remembered.</p>;
  if (status === 'declined') return <p className="card hint">Okay, not saved.</p>;
  if (person && !person.use.gifts) {
    return <p className="card hint">Past gifts are off for {person.name}. <button type="button" className="link" onClick={() => onManage(person)}>Manage</button></p>;
  }
  if (status === 'saved' && person) {
    return (
      <section className="space-y-3 rounded-2xl border border-brand/25 bg-tint/70 p-4">
        <h2 className="text-sm font-semibold">Saved for {person.name}</h2>
        <p className="hint">
          Next time we'll skip {product.type} gifts{person.use.tone && ` and start notes in a ${tone.toLowerCase()} tone`}.
        </p>
        <div className="flex gap-2">
          <button type="button" className="btn flex-1 !text-xs" onClick={() => onNextVisit(person)}>Preview next visit</button>
          <button type="button" className="btn-quiet" onClick={() => onManage(person)}>Manage</button>
        </div>
      </section>
    );
  }

  const save = () => {
    const gift = { id: `${product.id}-${Date.now()}`, name: product.name, type: product.type, occasion: request.occasion, date: 'Dec 2026' };
    if (person) {
      memory.update({ ...person, gifts: [gift, ...person.gifts], tone: person.use.tone ? tone : person.tone });
    } else {
      memory.add({
        id: `p-${Date.now()}`, name: name.trim(), relation: relation.trim(), aliases: [], request: request.text,
        interests: product.tags, gifts: [gift], tone, occasions: [],
        use: { interests: true, gifts: true, skipRepeats: true, tone: true, reminders: false },
      });
    }
    setStatus('saved');
  };

  return (
    <section className="space-y-3 rounded-2xl border border-brand/25 bg-tint/70 p-4">
      <h2 className="text-sm font-semibold">{person ? `Remember this gift for ${person.name}?` : 'Save this person for next time?'}</h2>
      <p className="hint">
        We'd keep the gift, the occasion{(!person || person.use.tone) && ' and your note\'s tone'}{!person && ', plus what they like'}. You can change or clear it any time.
      </p>
      {!person && (
        <div className="flex gap-2">
          <input className="input !bg-white" aria-label="Name" placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
          <input className="input !bg-white" aria-label="Relation" placeholder="Relation" value={relation} onChange={e => setRelation(e.target.value)} />
        </div>
      )}
      <div className="flex gap-2">
        <button type="button" className="btn flex-1 !text-xs" disabled={!person && !name.trim()} onClick={save}>Save</button>
        <button type="button" className="btn-quiet" onClick={() => setStatus('declined')}>Not now</button>
      </div>
    </section>
  );
}
