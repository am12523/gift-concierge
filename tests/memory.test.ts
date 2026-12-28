import { describe, expect, test } from 'vitest';
import catalog from '../src/data/catalog.json';
import { PEOPLE } from '../src/data/people';
import { formatDay } from '../src/lib/dates';
import { giftDeadline, reminderRequest, upcoming } from '../src/lib/reminders';
import { parseRequest } from '../src/lib/request';
import { findPerson, search } from '../src/lib/search';
import type { Person, Product } from '../src/types';

const products = catalog as Product[];
const [leo, mom] = PEOPLE;
const req = parseRequest(leo.request, products);
const ids = (r: ReturnType<typeof search>) => r.picks.map(p => p.id);

describe('gift memory', () => {
  test("skips last year's lantern and ranks the rest like the pitch", () => {
    const r = search(products, req, leo);
    expect(ids(r)).toEqual(['P04', 'P03', 'P06']);
    expect(r.repeats.map(x => x.product.id)).toEqual(['P01']);
  });

  test('"show anyway" brings the lantern back for one search', () => {
    const r = search(products, req, leo, ['lantern']);
    expect(r.repeats).toEqual([]);
    expect(r.matches).toBe(4);
  });

  test('nothing is skipped when memory is off or paused', () => {
    expect(search(products, req, null).repeats).toEqual([]);
  });

  test('each switch only turns off its own part', () => {
    const noSkips: Person = { ...leo, use: { ...leo.use, skipRepeats: false } };
    expect(search(products, req, noSkips).matches).toBe(4);
    const noInterests: Person = { ...leo, use: { ...leo.use, interests: false } };
    expect(search(products, req, noInterests).repeats).toHaveLength(1);
  });

  test('a saved gift is skipped next time', () => {
    const tumbler = products.find(p => p.id === 'P04')!;
    const after: Person = { ...leo, gifts: [{ id: 'x', name: tumbler.name, type: tumbler.type, occasion: 'Birthday', date: 'Dec 2026' }, ...leo.gifts] };
    expect(ids(search(products, req, after))).toEqual(['P03', 'P06']);
  });
});

test('hard limits hold whatever the score', () => {
  for (const budget of [20, 45, 90]) {
    const r = search(products, { ...req, budget }, null);
    expect(r.picks.every(p => p.price <= budget && p.inStock)).toBe(true);
  }
  expect(search(products, { ...req, zip: '10001' }, null).picks).toEqual([]);
});

test('finds people by name or alias, on whole words', () => {
  expect(findPerson(PEOPLE, 'gift for my mother')).toBe(mom);
  expect(findPerson(PEOPLE, 'gift for my friend Leonard')).toBeUndefined();
});

test('reminders are opt-in and aim for the day before', () => {
  expect(upcoming(PEOPLE).map(r => r.person.id)).toEqual(['leo']);
  expect(formatDay(giftDeadline(leo.occasions[0]))).toBe('Fri, Dec 11');
  expect(reminderRequest(leo, leo.occasions[0])).toContain('arriving by Dec 11 in 94704');
  expect(upcoming([{ ...leo, use: { ...leo.use, reminders: false } }])).toEqual([]);
});
