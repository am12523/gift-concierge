import type { GiftRequest, PastGift, Person, Product } from '../types';
import { catalogDate } from './dates';
import { rank } from './ranking';
import { mentions } from './request';

export const DELIVERY_ZIP = '94704'; // the only ZIP we estimated delivery for

export const sameType = (a: string, b: string) => a.toLowerCase().replace(/s$/, '') === b.toLowerCase().replace(/s$/, '');

export const findPerson = (people: Person[], text: string) =>
  people.find(p => [p.name, ...p.aliases].some(n => new RegExp(`\\b${n.replace(/[^\w\s-]/g, '')}\\b`, 'i').test(text)));

export type Repeat = { product: Product; gift: PastGift };

/**
 * Everything the results screen needs. `person` is null when memory is off or paused,
 * and `showAnyway` lists product types the shopper asked to see despite a past gift.
 */
export function search(products: Product[], req: GiftRequest, person: Person | null, showAnyway: string[] = []) {
  const inCategory = products.filter(p => p.category === req.category);
  const deliverable = req.zip === DELIVERY_ZIP
    ? inCategory.filter(p => p.inStock && catalogDate(p.arrives) <= req.by && !req.skip.some(w => mentions(p, w)))
    : [];

  const past = person?.use.gifts && person.use.skipRepeats ? person.gifts : [];
  const repeatOf = (p: Product) =>
    showAnyway.some(t => sameType(t, p.type)) ? undefined : past.find(g => sameType(g.type, p.type));

  const affordable = deliverable.filter(p => p.price <= req.budget);
  const repeats: Repeat[] = affordable.flatMap(p => {
    const gift = repeatOf(p);
    return gift ? [{ product: p, gift }] : [];
  });

  const tags = new Set(inCategory.flatMap(p => p.tags));
  const interests = [...new Set([
    ...(person?.use.interests ? person.interests : []),
    ...[...tags].filter(t => req.category.toLowerCase().includes(t)),
  ])];
  const matches = affordable.filter(p => !repeatOf(p));

  return {
    picks: rank(matches, req.budget, interests).slice(0, 3),
    matches: matches.length,
    repeats,
    // cheapest budget that would turn up something, for the empty state
    cheapest: Math.min(...deliverable.filter(p => !repeatOf(p)).map(p => p.price)),
  };
}

/** Pricier trending items we found a similar, cheaper gift for. */
export const ALTERNATIVES = [{
  productId: 'P04',
  instead: 'YETI Rambler 20 oz',
  price: 59.97,
  url: 'https://www.walmart.com/ip/546250134',
  why: 'Both are insulated steel tumblers that keep drinks cold at camp. The Trek holds 30 oz and has a straw lid.',
  trend: 'US searches for YETI Rambler rose 59% in the 30 days to Dec 4, 2026.',
}];
