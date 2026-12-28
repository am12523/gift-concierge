import { useState } from 'react';
import { PEOPLE } from './data/people';
import type { Person } from './types';

type Snapshot = { label: string; people: Person[]; on: boolean };

/** Everything the app remembers about the people someone shops for, with one level of undo. */
export function useGiftMemory() {
  const [people, setPeople] = useState<Person[]>(PEOPLE);
  const [on, setOn] = useState(true);
  const [undo, setUndo] = useState<Snapshot | null>(null);

  const remember = (label: string) => setUndo({ label, people, on });

  return {
    people,
    on,
    undo,
    setOn: (value: boolean) => { setUndo(null); setOn(value); },
    add: (person: Person) => setPeople([...people, person]),
    update: (person: Person) => setPeople(people.map(p => (p.id === person.id ? person : p))),
    clear: (person: Person) => {
      remember(`Cleared everything about ${person.name}`);
      setPeople(people.map(p => (p.id === person.id ? { ...p, interests: [], gifts: [], tone: null, occasions: [] } : p)));
    },
    remove: (person: Person) => {
      remember(`Deleted ${person.name}`);
      setPeople(people.filter(p => p.id !== person.id));
    },
    clearAll: () => {
      remember('Cleared all gift memory');
      setPeople([]);
    },
    undoLast: () => {
      if (!undo) return;
      setPeople(undo.people);
      setOn(undo.on);
      setUndo(null);
    },
    dismissUndo: () => setUndo(null),
    reset: () => { setPeople(PEOPLE); setOn(true); setUndo(null); },
  };
}

export type GiftMemory = ReturnType<typeof useGiftMemory>;
