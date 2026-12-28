import { describe, expect, test } from 'vitest';
import catalog from '../src/data/catalog.json';
import { DAY, TODAY, formatDay, parseDeadline } from '../src/lib/dates';
import { defaultTone, recipientName, writeNote } from '../src/lib/note';
import { parseRefinement, parseRequest } from '../src/lib/request';
import type { Product } from '../src/types';

const products = catalog as Product[];
const camping = products.filter(p => p.category === 'Camping & Outdoors');
const parse = (text: string) => parseRequest(text, products);

describe('one-sentence request', () => {
  test('pulls out every field', () => {
    const r = parse('Birthday gift for my brother Leo who loves camping, under $50, arriving by Friday in 94704');
    expect(r).toMatchObject({ category: 'Camping & Outdoors', budget: 50, zip: '94704', occasion: 'Birthday', name: 'Leo', relation: 'brother' });
    expect(formatDay(r.by)).toBe('Fri, Dec 11');
  });

  test('falls back to the category budget and Friday', () => {
    const r = parse('something for a coffee person');
    expect(r).toMatchObject({ category: 'Home Coffee Bar', budget: 75 });
    expect(r.by).toBe(TODAY + 4 * DAY);
  });

  test('skips what they already have', () => {
    expect(parse('camping gift, already has a lantern, under $40').skip).toEqual(['lantern']);
  });
});

test('deadlines', () => {
  expect(formatDay(parseDeadline('Tomorrow')!)).toBe('Tue, Dec 8');
  expect(formatDay(parseDeadline('sunday')!)).toBe('Sun, Dec 13');
  expect(formatDay(parseDeadline('Jan 3')!)).toBe('Sun, Jan 3'); // next year
  expect(parseDeadline('whenever')).toBeNull();
});

describe('follow-up changes', () => {
  test('reads several at once', () => {
    const r = parseRefinement('under $30, already has a headlamp and by Thursday', camping);
    expect(r).toMatchObject({ budget: 30, skip: ['headlamp'], unknown: [] });
    expect(formatDay(r.by!)).toBe('Thu, Dec 10');
  });

  test('says what it did not understand', () => {
    expect(parseRefinement('purple, no chairs', camping)).toMatchObject({ skip: ['chair'], unknown: ['purple'] });
  });
});

test('notes match the person and occasion', () => {
  const niece = parse('Holiday gift for my 8-year-old niece who loves science');
  expect(defaultTone(niece)).toBe('Playful');
  const mom = parse('Birthday gift for my mom who loves coffee');
  expect(recipientName(mom)).toBe('Mom');
  expect(defaultTone(mom)).toBe('Respectful');
  expect(writeNote(mom, 'Warm')).toMatch(/^Happy birthday, Mom! /);
});
