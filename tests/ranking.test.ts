import { expect, test } from 'vitest';
import catalog from '../src/data/catalog.json';
import { rank } from '../src/lib/ranking';
import type { Product } from '../src/types';
import cases from './rankings.json';

const products = catalog as Product[];

test(`matches the Python engine on ${cases.length} searches`, () => {
  for (const c of cases) {
    const group = products.filter(p => c.ids.includes(p.id));
    expect(rank(group, c.budget, c.interests).map(p => p.id)).toEqual(c.ranked);
  }
});
