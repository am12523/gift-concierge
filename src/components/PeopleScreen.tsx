import { ChevronLeft, ChevronRight, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { MONTHS } from '../lib/dates';
import { daysUntil, whenText } from '../lib/reminders';
import type { Person } from '../types';
import type { GiftMemory } from '../useGiftMemory';
import { Initial, Toggle, UndoBar, plural } from './ui';

type ListProps = { memory: GiftMemory; onOpen: (p: Person) => void };

export function PeopleList({ memory, onOpen }: ListProps) {
  return (
    <div className="space-y-4">
      <UndoBar memory={memory} />
      <section className="card">
        <h1 className="text-lg font-semibold">People you shop for</h1>
        <Toggle
          label="Gift memory" checked={memory.on} onChange={memory.setOn}
          detail={memory.on ? 'Remembers interests, past gifts and the tone of your notes.' : 'Off. Nothing below is used, and nothing new is saved.'}
        />
        <ul className={`divide-y divide-line border-t border-line ${memory.on ? '' : 'opacity-50'}`}>
          {memory.people.map(p => (
            <li key={p.id}>
              <button type="button" className="flex w-full items-center gap-3 py-3 text-left" onClick={() => onOpen(p)}>
                <Initial name={p.name} />
                <span className="flex-1">
                  <span className="block text-sm font-medium">{p.name}</span>
                  <span className="hint">{plural(p.gifts.length, 'past gift')}, {plural(p.interests.length, 'interest')}</span>
                </span>
                <ChevronRight className="icon text-soft" />
              </button>
            </li>
          ))}
          {!memory.people.length && <li className="hint py-3">No one saved. You can add someone after choosing a gift.</li>}
        </ul>
        {memory.people.length > 0 && (
          <button type="button" className="btn-quiet mt-2 w-full !text-red-700" onClick={memory.clearAll}>
            <Trash2 className="h-3.5 w-3.5" /> Clear everything
          </button>
        )}
      </section>
      <p className="hint px-1">Leo and Mom are made up for the demo. Nothing you enter leaves your browser, and it resets when you reload.</p>
    </div>
  );
}

type Props = { person: Person | undefined; memory: GiftMemory; backLabel: string; onBack: () => void };

export function PersonScreen({ person: p, memory, backLabel, onBack }: Props) {
  const [interest, setInterest] = useState('');
  const [occasion, setOccasion] = useState({ label: 'Birthday', month: 1, day: 1 });
  const back = <button type="button" className="link inline-flex items-center" onClick={onBack}><ChevronLeft className="icon" /> {backLabel}</button>;
  if (!p) return <div className="space-y-4">{back}<UndoBar memory={memory} /></div>;

  const { use } = p;
  const change = (patch: Partial<Person>) => memory.update({ ...p, ...patch });
  const toggle = (key: keyof Person['use']) => (value: boolean) => change({ use: { ...use, [key]: value } });
  const remove = <T,>(list: T[], item: T) => list.filter(x => x !== item);

  return (
    <div className="space-y-4">
      {back}
      <UndoBar memory={memory} />
      <section className="card">
        <h1 className="text-lg font-semibold">{p.name}</h1>
        <p className="hint">You see and control everything saved about {p.name}. They're never contacted.</p>
        <div className="mt-2 divide-y divide-line">
          <Toggle label="Interests" detail="Used to rank picks" checked={use.interests} onChange={toggle('interests')} />
          <Toggle label="Past gifts" detail="When off, new gifts aren't saved" checked={use.gifts} onChange={toggle('gifts')} />
          <Toggle label="Skip repeats" detail="Hide the same kind of gift next time" checked={use.gifts && use.skipRepeats} disabled={!use.gifts} onChange={toggle('skipRepeats')} />
          <Toggle label="Note tone" detail={p.tone ? `Last used: ${p.tone.toLowerCase()}` : 'None saved yet'} checked={use.tone} onChange={toggle('tone')} />
          <Toggle label="Reminders" detail="Off unless you turn it on" checked={use.reminders} onChange={toggle('reminders')} />
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="text-sm font-semibold">Interests</h2>
        <div className="flex flex-wrap gap-1.5">
          {p.interests.map(i => (
            <button key={i} type="button" className="chip" aria-label={`Remove ${i}`} onClick={() => change({ interests: remove(p.interests, i) })}>
              {i} <X className="h-3 w-3" />
            </button>
          ))}
        </div>
        <form className="flex gap-2" onSubmit={e => {
          e.preventDefault();
          const value = interest.trim().toLowerCase();
          if (value && !p.interests.includes(value)) change({ interests: [...p.interests, value] });
          setInterest('');
        }}>
          <input className="input" aria-label="Add an interest" placeholder="Add one, like fishing" value={interest} onChange={e => setInterest(e.target.value)} />
          <button className="btn !py-2 !text-xs">Add</button>
        </form>
      </section>

      <section className="card">
        <h2 className="text-sm font-semibold">Past gifts</h2>
        <ul className="divide-y divide-line">
          {p.gifts.map(g => (
            <li key={g.id} className="flex items-center justify-between py-2.5">
              <span><span className="block text-sm">{g.name}</span><span className="hint">{g.occasion}, {g.date}</span></span>
              <button type="button" aria-label={`Forget ${g.name}`} onClick={() => change({ gifts: remove(p.gifts, g) })}><X className="icon text-soft" /></button>
            </li>
          ))}
          {!p.gifts.length && <li className="hint py-2">None saved.</li>}
        </ul>
      </section>

      <section className="card space-y-3">
        <h2 className="text-sm font-semibold">Dates to remember</h2>
        {p.occasions.map(o => (
          <div key={o.id} className="flex items-center justify-between text-sm">
            <span>{o.label}, {MONTHS[o.month - 1]} {o.day} <span className="text-soft">({whenText(daysUntil(o))})</span></span>
            <button type="button" aria-label={`Remove ${o.label}`} onClick={() => change({ occasions: remove(p.occasions, o) })}><X className="icon text-soft" /></button>
          </div>
        ))}
        <form className="flex gap-1.5" onSubmit={e => {
          e.preventDefault();
          change({ occasions: [...p.occasions, { ...occasion, id: `${p.id}-${Date.now()}` }] });
        }}>
          <select className="input" aria-label="Occasion" value={occasion.label} onChange={e => setOccasion({ ...occasion, label: e.target.value })}>
            {['Birthday', 'Anniversary', 'Graduation'].map(l => <option key={l}>{l}</option>)}
          </select>
          <select className="input !flex-none" aria-label="Month" value={occasion.month} onChange={e => setOccasion({ ...occasion, month: Number(e.target.value), day: 1 })}>
            {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
          </select>
          <select className="input !flex-none" aria-label="Day" value={occasion.day} onChange={e => setOccasion({ ...occasion, day: Number(e.target.value) })}>
            {Array.from({ length: new Date(2028, occasion.month, 0).getDate() }, (_, i) => <option key={i}>{i + 1}</option>)}
          </select>
          <button className="btn !px-3 !py-2 !text-xs">Add</button>
        </form>
      </section>

      <div className="flex gap-2">
        <button type="button" className="btn-quiet flex-1 !text-red-700" onClick={() => memory.clear(p)}>Clear {p.name}'s details</button>
        <button type="button" className="btn-quiet !text-red-700" onClick={() => memory.remove(p)}>Delete</button>
      </div>
    </div>
  );
}
