import { Gift, RotateCcw, ShoppingCart, Users } from 'lucide-react';
import { useState } from 'react';
import { AskScreen } from './components/AskScreen';
import { CartScreen } from './components/CartScreen';
import { Criteria } from './components/Criteria';
import { MemoryPanel } from './components/MemoryPanel';
import { NoteScreen } from './components/NoteScreen';
import { PeopleList, PersonScreen } from './components/PeopleScreen';
import { Picks } from './components/Picks';
import { CATEGORIES } from './data/categories';
import catalog from './data/catalog.json';
import { defaultTone, recipientName, writeNote } from './lib/note';
import { reminderRequest, upcoming } from './lib/reminders';
import { parseRequest } from './lib/request';
import { findPerson, search } from './lib/search';
import type { CartItem, GiftRequest, Person, Product } from './types';
import { useGiftMemory } from './useGiftMemory';

const products = catalog as Product[];

type Screen = 'ask' | 'picks' | 'note' | 'cart' | 'people' | 'person';

export default function App() {
  const memory = useGiftMemory();
  const [screen, setScreen] = useState<Screen>('ask');
  const [text, setText] = useState('');
  const [req, setReq] = useState<GiftRequest>(() => parseRequest(CATEGORIES[0].example, products));
  const [draft, setDraft] = useState<CartItem | null>(null);
  const [cart, setCart] = useState<CartItem | null>(null);
  const [openId, setOpenId] = useState('');
  const [cameFrom, setCameFrom] = useState<Screen>('people');
  const [dismissed, setDismissed] = useState<string[]>([]);

  // These three only last for the current search.
  const [paused, setPaused] = useState(false);
  const [showAnyway, setShowAnyway] = useState<string[]>([]);
  const [nextVisit, setNextVisit] = useState(false);

  const person = findPerson(memory.people, req.text);
  const known = memory.on && !paused ? person : undefined;
  const results = search(products, req, known ?? null, showAnyway);

  const run = (request: string, isNextVisit = false) => {
    setText(request);
    setReq(parseRequest(request, products));
    setPaused(false);
    setShowAnyway([]);
    setNextVisit(isNextVisit);
    setScreen('picks');
  };

  const choose = (product: Product) => {
    const tone = (known?.use.tone && known.tone) || defaultTone(req);
    const note = writeNote(req, tone, known?.name ?? recipientName(req));
    setDraft({ product, request: req, note, tone, memoryPaused: paused });
    setScreen('note');
  };

  const open = (p: Person) => {
    setCameFrom(screen === 'person' ? cameFrom : screen);
    setOpenId(p.id);
    memory.dismissUndo();
    setScreen('person');
  };

  const restart = () => {
    memory.reset();
    setCart(null);
    setDraft(null);
    setText('');
    setDismissed([]);
    setScreen('ask');
  };

  const reminders = memory.on ? upcoming(memory.people).filter(r => !dismissed.includes(r.occasion.id)) : [];
  const tab = screen === 'people' || screen === 'person' ? 'people' : screen === 'cart' ? 'cart' : 'ask';

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center gap-10 sm:p-6 lg:flex-row lg:gap-20">
      <Intro onRestart={restart} />

      <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-page sm:h-[800px] sm:max-h-[calc(100dvh-48px)] sm:w-[390px] sm:rounded-[36px] sm:border-[7px] sm:border-ink sm:shadow-2xl">
        <header className="flex items-center justify-between bg-brand px-5 pb-3.5 pt-4 text-white">
          <button type="button" className="flex items-center gap-2 font-display text-lg font-semibold" onClick={() => setScreen('ask')}>
            <Gift className="h-5 w-5 text-accent" /> Gift Concierge
          </button>
          <button type="button" aria-label="Start over" title="Start over" onClick={restart}><RotateCcw className="icon opacity-80" /></button>
        </header>

        <main key={screen + openId} className="flex-1 space-y-4 overflow-y-auto p-4">
          {screen === 'ask' && (
            <AskScreen
              text={text} people={memory.on ? memory.people : []} reminders={reminders}
              onText={setText} onSearch={() => run(text.trim() || CATEGORIES[0].example)}
              onReminder={r => run(reminderRequest(r.person, r.occasion))}
              onDismiss={r => setDismissed([...dismissed, r.occasion.id])}
              onManage={open}
            />
          )}

          {screen === 'picks' && (
            <>
              <Criteria req={req} onChange={patch => setReq({ ...req, ...patch })} onEdit={() => setScreen('ask')} />
              {person && (
                <MemoryPanel
                  person={person} on={memory.on} paused={paused} nextVisit={nextVisit} repeats={results.repeats} showAnyway={showAnyway}
                  onPause={setPaused} onShowAnyway={setShowAnyway} onManage={() => open(person)}
                />
              )}
              <Picks
                products={products} req={req} results={results} usesMemory={!!known}
                onChange={patch => setReq({ ...req, ...patch })} onPick={choose}
              />
            </>
          )}

          {screen === 'note' && draft && (
            <NoteScreen
              item={draft} name={known?.name ?? recipientName(draft.request)} remembered={!!known?.use.tone && !!known.tone && !cart}
              onSave={item => { setCart(item); setScreen('cart'); }} onBack={() => setScreen(cart ? 'cart' : 'picks')}
            />
          )}

          {screen === 'cart' && (cart ? (
            <CartScreen
              item={cart} person={findPerson(memory.people, cart.request.text)} memory={memory}
              onEditNote={() => { setDraft(cart); setScreen('note'); }} onBack={() => setScreen('picks')} onManage={open}
              onNextVisit={p => { setCart(null); run(p.request.replace(/^\s*[\w']+\s+gift/i, 'Holiday gift'), true); }}
            />
          ) : (
            <section className="card space-y-3 text-center">
              <h1 className="text-lg font-semibold">Your cart is empty</h1>
              <button type="button" className="btn" onClick={() => setScreen('ask')}>Find a gift</button>
            </section>
          ))}

          {screen === 'people' && <PeopleList memory={memory} onOpen={open} />}
          {screen === 'person' && (
            <PersonScreen
              person={memory.people.find(p => p.id === openId)} memory={memory} onBack={() => setScreen(cameFrom)}
              backLabel={{ ask: 'Back', picks: 'Back to picks', note: 'Back', cart: 'Back to cart', people: 'People', person: 'Back' }[cameFrom]}
            />
          )}
        </main>

        <nav className="flex border-t border-line bg-white">
          {([['ask', 'Find a gift', Gift], ['people', 'People', Users], ['cart', cart ? 'Cart (1)' : 'Cart', ShoppingCart]] as const).map(([id, label, Icon]) => (
            <button
              key={id} type="button" onClick={() => setScreen(id)} aria-current={tab === id ? 'page' : undefined}
              className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-semibold ${tab === id ? 'text-brand' : 'text-soft'}`}
            >
              <Icon className="h-5 w-5" /> {label}
            </button>
          ))}
        </nav>
        <p className="bg-white px-4 pb-2.5 text-center text-[10px] leading-snug text-soft">
          Student prototype. Not affiliated with or endorsed by Walmart.
        </p>
      </div>
    </div>
  );
}

function Intro({ onRestart }: { onRestart: () => void }) {
  return (
    <aside className="hidden max-w-sm space-y-5 lg:block">
      <h1 className="text-4xl font-semibold leading-tight tracking-tight">A gift finder that remembers who you shop for</h1>
      <p className="leading-relaxed text-soft">
        A prototype from the 2026 Walmart case competition. It ranks 47 real products by interest, search trends, ratings, reviews
        and price, and skips anything too similar to a past gift.
      </p>
      <ol className="list-decimal space-y-2 pl-5 leading-relaxed text-soft">
        <li>Open Leo's birthday reminder. He got a lantern last year, so lanterns are skipped.</li>
        <li>Choose the tumbler, change the tone of the note, and save it for next time.</li>
        <li>Preview the next visit. Now tumblers are skipped too.</li>
        <li>Go to People to see what's saved, switch parts of it off, or clear it.</li>
      </ol>
      <div className="flex items-center gap-5 pt-1">
        <a className="btn" href="https://github.com/am12523/gift-concierge">Code and write-up</a>
        <button type="button" className="link" onClick={onRestart}>Start over</button>
      </div>
      <p className="hint">Prices and ratings are from walmart.com on Dec 5, 2026. Delivery dates are estimates for ZIP 94704.</p>
    </aside>
  );
}
