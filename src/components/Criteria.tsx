import { X } from 'lucide-react';
import { useState } from 'react';
import { CATEGORIES } from '../data/categories';
import { DAY, TODAY, formatDay, parseDeadline } from '../lib/dates';
import type { GiftRequest } from '../types';

type Field = 'category' | 'budget' | 'zip' | 'by';
type Props = { req: GiftRequest; onChange: (patch: Partial<GiftRequest>) => void; onEdit: () => void };

const DEADLINES = [TODAY + DAY, TODAY + 4 * DAY, TODAY + 5 * DAY, TODAY + 7 * DAY];

/** The parsed request as editable chips. */
export function Criteria({ req, onChange, onEdit }: Props) {
  const [open, setOpen] = useState<Field | null>(null);
  const [draft, setDraft] = useState('');
  const [problem, setProblem] = useState('');

  const apply = (patch: Partial<GiftRequest>) => {
    onChange(patch);
    setOpen(null);
    setDraft('');
    setProblem('');
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (open === 'budget') {
      const n = Number(draft.replace('$', ''));
      return n > 0 ? apply({ budget: n }) : setProblem('Enter an amount, like 40');
    }
    if (open === 'zip') return /^\d{5}$/.test(draft) ? apply({ zip: draft }) : setProblem('Enter a 5-digit ZIP');
    const by = parseDeadline(draft.replace(/^by\s+/i, ''));
    return by ? apply({ by }) : setProblem('Try a day like Friday or Dec 14');
  };

  const chip = (field: Field, label: string) => (
    <button
      type="button" className={`chip ${open === field ? 'chip-on' : ''}`}
      onClick={() => { setOpen(open === field ? null : field); setDraft(''); setProblem(''); }}
    >
      {label}
    </button>
  );
  const option = (label: string, on: boolean, patch: Partial<GiftRequest>) => (
    <button key={label} type="button" className={`chip ${on ? 'chip-on' : ''}`} onClick={() => apply(patch)}>{label}</button>
  );

  return (
    <section className="card space-y-3 !p-3.5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Looking for</h2>
        <button type="button" className="link" onClick={onEdit}>Edit request</button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {chip('category', req.category)}
        {chip('budget', `Under $${req.budget}`)}
        {chip('by', `By ${formatDay(req.by)}`)}
        {chip('zip', req.zip)}
        {req.skip.map(word => (
          <button key={word} type="button" className="chip !border-accent !bg-note !text-ink"
            onClick={() => onChange({ skip: req.skip.filter(w => w !== word) })}>
            No {word} <X className="h-3 w-3" />
          </button>
        ))}
      </div>
      {open && (
        <div className="space-y-2.5 border-t border-line pt-3">
          <div className="flex flex-wrap gap-1.5">
            {open === 'category' && CATEGORIES.map(c => option(c.name, c.name === req.category, { category: c.name, skip: [] }))}
            {open === 'budget' && [30, 50, 100].map(n => option(`$${n}`, n === req.budget, { budget: n }))}
            {open === 'by' && DEADLINES.map(t => option(formatDay(t), t === req.by, { by: t }))}
          </div>
          {open !== 'category' && (
            <form className="flex gap-2" onSubmit={submit}>
              <input
                className="input" autoFocus value={draft} onChange={e => setDraft(e.target.value)} aria-label={`New ${open}`}
                placeholder={{ budget: 'Another amount', zip: '5-digit ZIP', by: 'Another day, like Dec 14' }[open]}
              />
              <button className="btn !py-2 !text-xs">Apply</button>
            </form>
          )}
          {problem && <p className="text-xs text-red-700">{problem}</p>}
        </div>
      )}
    </section>
  );
}
