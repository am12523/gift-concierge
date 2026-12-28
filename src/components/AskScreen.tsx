import { ArrowRight, Bell, X } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { formatDay, nextDate } from '../lib/dates';
import { daysUntil, giftDeadline, whenText } from '../lib/reminders';
import { findPerson } from '../lib/search';
import type { Occasion, Person } from '../types';
import { Initial } from './ui';

type Reminder = { person: Person; occasion: Occasion };

type Props = {
  text: string;
  people: Person[];
  reminders: Reminder[];
  onText: (text: string) => void;
  onSearch: () => void;
  onReminder: (r: Reminder) => void;
  onDismiss: (r: Reminder) => void;
  onManage: (p: Person) => void;
};

export function AskScreen({ text, people, reminders, onText, onSearch, onReminder, onDismiss, onManage }: Props) {
  const current = findPerson(people, text);
  return (
    <div className="space-y-4">
      {reminders.map(r => (
        <section key={r.occasion.id} className="space-y-2 rounded-2xl border border-accent bg-note p-4">
          <div className="flex items-start justify-between">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold">
              <Bell className="icon" /> {r.person.name}'s {r.occasion.label.toLowerCase()} is {whenText(daysUntil(r.occasion))}
            </h2>
            <button type="button" aria-label="Dismiss reminder" onClick={() => onDismiss(r)}><X className="icon text-soft" /></button>
          </div>
          <p className="hint">
            {formatDay(nextDate(r.occasion.month, r.occasion.day))}. We'll look for gifts that arrive
            by {formatDay(giftDeadline(r.occasion))} and skip what you gave {r.person.name} before.
          </p>
          <div className="flex items-center gap-4">
            <button type="button" className="btn !py-2 !text-xs" onClick={() => onReminder(r)}>
              Find gifts for {r.person.name} <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button type="button" className="link" onClick={() => onManage(r.person)}>Reminder settings</button>
          </div>
        </section>
      ))}

      <section className="card space-y-4">
        <h1 className="text-lg font-semibold">Who are you shopping for?</h1>
        {people.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {people.map(p => (
              <button
                key={p.id} type="button" onClick={() => onText(p.request)}
                className={`inline-flex items-center gap-1.5 rounded-full border py-1 pl-1 pr-3 text-xs font-semibold ${
                  current?.id === p.id ? 'border-brand bg-brand text-white' : 'border-line bg-white'}`}
              >
                <Initial name={p.name} /> {p.name}
              </button>
            ))}
          </div>
        )}
        <form className="space-y-3" onSubmit={e => { e.preventDefault(); onSearch(); }}>
          <textarea
            rows={3} aria-label="Describe the gift" value={text} onChange={e => onText(e.target.value)}
            placeholder={CATEGORIES[0].example}
            className="w-full resize-none rounded-xl border border-line bg-page/60 px-3.5 py-3 text-sm focus:border-brand focus:bg-white focus:outline-none"
          />
          <button className="btn w-full">Find gifts <ArrowRight className="icon" /></button>
        </form>
        <div>
          <p className="hint mb-2">Or start from an example</p>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map(c => (
              <button key={c.name} type="button" className="chip" onClick={() => onText(c.example)}>{c.short}</button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
