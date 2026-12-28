import { History, PauseCircle, PlayCircle } from 'lucide-react';
import type { Repeat } from '../lib/search';
import type { Person } from '../types';
import { plural } from './ui';

type Props = {
  person: Person;
  on: boolean;
  paused: boolean;
  nextVisit: boolean;
  repeats: Repeat[];
  showAnyway: string[];
  onPause: (paused: boolean) => void;
  onShowAnyway: (types: string[]) => void;
  onManage: () => void;
};

/** What the app is using about this person, and what it left out because of it. */
export function MemoryPanel({ person, on, paused, nextVisit, repeats, showAnyway, onPause, onShowAnyway, onManage }: Props) {
  if (!on) {
    return (
      <p className="card hint flex items-center justify-between gap-3 !p-3.5">
        Gift memory is off, so nothing saved about {person.name} is used.
        <button type="button" className="link" onClick={onManage}>Manage</button>
      </p>
    );
  }
  if (paused) {
    return (
      <div className="card hint space-y-2 !p-3.5">
        <p>Paused for this search. Picks ignore what you saved about {person.name}, and nothing new is saved.</p>
        <button type="button" className="link inline-flex items-center gap-1" onClick={() => onPause(false)}>
          <PlayCircle className="h-3.5 w-3.5" /> Use gift memory again
        </button>
      </div>
    );
  }
  const likes = person.use.interests ? person.interests : [];
  const gifts = person.use.gifts ? person.gifts : [];
  return (
    <section aria-label="Gift memory" className="space-y-2.5 rounded-2xl border border-brand/25 bg-tint/70 p-3.5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold text-brand">
          <History className="icon" /> Saved about {person.name}
          {nextVisit && <span className="whitespace-nowrap rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-ink">Next visit</span>}
        </h2>
        <button type="button" className="link" onClick={onManage}>Manage</button>
      </div>
      {!likes.length && !gifts.length && <p className="hint">Nothing yet. Save a gift at checkout to start.</p>}
      {likes.length > 0 && (
        <p className="hint">Likes {likes.slice(0, 4).join(', ')}{likes.length > 4 && ` and ${likes.length - 4} more`}</p>
      )}
      {gifts.length > 0 && (
        <p className="hint">Past gifts: {gifts.slice(0, 3).map(g => `${g.name} (${g.date})`).join(', ')}</p>
      )}
      {repeats.length > 0 && (
        <div className="space-y-1.5 rounded-xl border border-brand/15 bg-white p-3">
          <p className="text-xs font-semibold">Skipped {plural(repeats.length, 'repeat')}</p>
          {repeats.map(({ product, gift }) => (
            <div key={product.id} className="flex items-start justify-between gap-3">
              <p className="hint">{product.name}. Too close to the {gift.name} from {gift.date}.</p>
              <button type="button" className="link shrink-0" onClick={() => onShowAnyway([...showAnyway, product.type])}>Show anyway</button>
            </div>
          ))}
        </div>
      )}
      {showAnyway.length > 0 && (
        <p className="hint">
          Showing {showAnyway.join(', ')} again for this search.{' '}
          <button type="button" className="link" onClick={() => onShowAnyway([])}>Skip repeats</button>
        </p>
      )}
      <button type="button" className="hint inline-flex items-center gap-1 hover:text-ink" onClick={() => onPause(true)}>
        <PauseCircle className="h-3.5 w-3.5" /> Don't use this for the current search
      </button>
    </section>
  );
}
