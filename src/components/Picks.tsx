import { PackageCheck, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { catalogDate, formatDay } from '../lib/dates';
import { ALTERNATIVES, DELIVERY_ZIP, search, type Repeat } from '../lib/search';
import { mentions, parseRefinement } from '../lib/request';
import type { GiftRequest, Product } from '../types';
import { ProductIcon, money } from './ui';

type Props = {
  products: Product[];
  req: GiftRequest;
  results: ReturnType<typeof search>;
  usesMemory: boolean;
  onChange: (patch: Partial<GiftRequest>) => void;
  onPick: (p: Product) => void;
};

export function Picks({ products, req, results, usesMemory, onChange, onPick }: Props) {
  const inCategory = products.filter(p => p.category === req.category);
  const [text, setText] = useState('');
  const [message, setMessage] = useState('');

  const refine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const { skip, budget, by, unknown } = parseRefinement(text, inCategory);
    onChange({ skip: [...new Set([...req.skip, ...skip])], budget: budget ?? req.budget, by: by ?? req.by });
    setMessage(unknown.length ? `Didn't understand "${unknown.join('", "')}". Try a budget, a day or something to skip.` : '');
    setText('');
  };

  return (
    <>
      <form className="card space-y-2 !p-3.5" onSubmit={refine}>
        <label htmlFor="refine" className="text-sm font-semibold">Change something</label>
        <div className="flex gap-2">
          <input id="refine" className="input" value={text} onChange={e => setText(e.target.value)} placeholder="under $30, already has a headlamp" />
          <button className="btn !py-2 !text-xs">Update</button>
        </div>
        {message && <p className="text-xs text-red-700">{message}</p>}
      </form>

      {results.picks.length ? (
        <section className="space-y-3">
          <h2 className="px-1 text-sm font-semibold">
            Top {results.picks.length} of {results.matches} that fit
          </h2>
          {results.picks.map((p, i) => <PickCard key={p.id} product={p} place={i + 1} onPick={() => onPick(p)} />)}
        </section>
      ) : (
        <NoMatches req={req} cheapest={results.cheapest} repeats={results.repeats} onChange={onChange} />
      )}

      <Alternatives products={inCategory} req={req} repeats={usesMemory ? results.repeats : []} onPick={onPick} />
    </>
  );
}

function PickCard({ product: p, place, onPick }: { product: Product; place: number; onPick: () => void }) {
  return (
    <article className="card space-y-3 !p-3.5">
      <div className="flex gap-3">
        <ProductIcon product={p} />
        <div className="min-w-0">
          <h3 className="text-sm font-semibold leading-snug">{place}. {p.name}</h3>
          <p className="mt-1 text-sm">
            <span className="font-bold">{money(p.price)}</span>
            <span className="text-soft"> · {p.rating} stars from {p.reviews.toLocaleString()} reviews</span>
          </p>
          <a className="link" href={p.url} target="_blank" rel="noreferrer">Listing on walmart.com</a>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <Arrival product={p} />
        <button type="button" className="btn !py-2 !text-xs" onClick={onPick}>Choose</button>
      </div>
    </article>
  );
}

export function Arrival({ product }: { product: Product }) {
  return (
    <p className="flex items-center gap-1.5 text-xs font-medium text-brand">
      <PackageCheck className="icon" /> Arrives about {formatDay(catalogDate(product.arrives))}
    </p>
  );
}

function NoMatches({ req, cheapest, repeats, onChange }: Pick<Props, 'req' | 'onChange'> & { cheapest: number; repeats: Repeat[] }) {
  const reason = req.zip !== DELIVERY_ZIP
    ? `This demo only has delivery estimates for ${DELIVERY_ZIP}.`
    : repeats.length
      ? 'Everything left repeats a past gift. Use "Show anyway" above to see it.'
      : 'Try a later date, a higher budget or fewer exclusions.';
  return (
    <section className="card space-y-2 text-center">
      <h2 className="text-sm font-semibold">Nothing under ${req.budget} arrives by {formatDay(req.by)}</h2>
      <p className="hint">{reason}</p>
      {Number.isFinite(cheapest) && cheapest > req.budget && (
        <button type="button" className="btn !text-xs" onClick={() => onChange({ budget: Math.ceil(cheapest) })}>
          Raise budget to ${Math.ceil(cheapest)}
        </button>
      )}
    </section>
  );
}

function Alternatives({ products, req, repeats, onPick }: { products: Product[]; req: GiftRequest; repeats: Repeat[]; onPick: (p: Product) => void }) {
  const found = ALTERNATIVES.flatMap(alt => {
    const product = products.find(p => p.id === alt.productId);
    const hidden = !product || repeats.some(r => r.product.id === product.id) || req.skip.some(w => mentions(product, w));
    return hidden ? [] : [{ ...alt, product }];
  });
  if (!found.length) return null;
  return (
    <section className="space-y-3 pt-1">
      <h2 className="flex items-center gap-1.5 px-1 text-sm font-semibold"><TrendingUp className="icon" /> Trending, for less</h2>
      {found.map(({ product: p, ...alt }) => {
        const problem = req.zip !== DELIVERY_ZIP ? `No delivery estimate for ${req.zip}.`
          : p.price > req.budget ? `${money(p.price - req.budget)} over your budget.`
          : catalogDate(p.arrives) > req.by ? 'Arrives after your deadline.' : '';
        return (
          <article key={p.id} className="card space-y-2.5 !p-3.5">
            <p className="hint">Instead of the <a className="underline" href={alt.url} target="_blank" rel="noreferrer">{alt.instead}</a> ({money(alt.price)} from a third-party seller)</p>
            <div className="flex gap-3">
              <ProductIcon product={p} />
              <div>
                <h3 className="text-sm font-semibold leading-snug">{p.name}</h3>
                <p className="mt-1 text-sm">
                  <span className="font-bold">{money(p.price)}</span>
                  <span className="text-soft"> · {Math.round(100 * (1 - p.price / alt.price))}% less</span>
                </p>
              </div>
            </div>
            <p className="hint">{alt.why} {alt.trend}</p>
            {problem
              ? <p className="rounded-lg bg-note px-3 py-2 text-xs">{problem}</p>
              : <button type="button" className="btn w-full !py-2 !text-xs" onClick={() => onPick(p)}>Choose this instead</button>}
          </article>
        );
      })}
    </section>
  );
}
