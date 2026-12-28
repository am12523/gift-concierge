import { CATEGORIES, categoryFor } from '../data/categories';
import type { GiftRequest, Product } from '../types';
import { DAY, TODAY, parseDeadline } from './dates';

const RELATIONS = /\b(grandmother|grandfather|grandma|grandpa|mother|father|mom|mum|dad|brother|sister|niece|nephew|partner|friend|cousin|son|daughter)\b/i;
const DEADLINE = /\b(?:by|before|on)\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|next week|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2})\b/i;
const OCCASIONS: [RegExp, string][] = [
  [/birthday/i, 'Birthday'], [/anniversary/i, 'Anniversary'], [/graduat/i, 'Graduation'], [/holiday|christmas|hanukkah/i, 'Holiday'],
];

/** Pull the category, budget, ZIP, deadline and recipient out of one sentence. */
export function parseRequest(text: string, products: Product[], fallback = CATEGORIES[0]): GiftRequest {
  const category = categoryFor(text) ?? fallback;
  const budget = text.match(/\$\s*(\d+(?:\.\d{1,2})?)/);
  const deadline = text.match(DEADLINE)?.[1] ?? text.match(/this weekend|tomorrow/i)?.[0];
  const relation = text.match(RELATIONS);
  const afterRelation = relation ? text.slice(relation.index! + relation[0].length) : '';
  const age = text.match(/\b(\d{1,3})[ -]years?[ -]old\b|\b(?:aged?|turning)\s+(\d{1,3})\b/i);

  const owned = text.match(/\balready (?:has|owns)\s+[^,;.!?]+?(?=\s+(?:and|but|under|by|arriving)\b|[,;.!?]|$)/gi) ?? [];
  const inCategory = products.filter(p => p.category === category.name);

  return {
    text,
    category: category.name,
    budget: budget ? Number(budget[1]) : category.budget,
    zip: text.match(/\b(\d{5})\b/)?.[1] ?? '94704',
    by: (deadline && parseDeadline(deadline)) || TODAY + 4 * DAY,
    occasion: OCCASIONS.find(([pattern]) => pattern.test(text))?.[1] ?? 'Just because',
    name: afterRelation.match(/^\s+([A-Z][a-z]+)\b/)?.[1] ?? text.match(/\bfor\s+([A-Z][a-z]+)\b/)?.[1] ?? '',
    relation: relation?.[0].toLowerCase() ?? '',
    age: age ? Number(age[1] ?? age[2]) : null,
    skip: parseRefinement(owned.join(', '), inCategory).skip,
  };
}

export type Refinement = { skip: string[]; budget?: number; by?: number; unknown: string[] };

/**
 * Reads short follow-ups like "under $30, already has a tumbler, by Thursday".
 * Anything it can't place goes in `unknown` so the app can say so instead of ignoring it.
 */
export function parseRefinement(text: string, products: Product[]): Refinement {
  const words = new Set(products.flatMap(p => [p.type, ...p.tags, ...(p.name.toLowerCase().match(/[a-z][a-z-]+/g) ?? [])]));
  const out: Refinement = { skip: [], unknown: [] };

  for (const raw of text.split(/[,;\n]|\s+(?:and|but)\s+/i)) {
    const clause = raw.trim().replace(/[.!?]+$/, '');
    if (!clause) continue;

    const amount = clause.match(/^(?:under|below|up to|at most|no more than|less than|budget(?: of)?)\s*\$?\s*(\d+(?:\.\d{1,2})?)$/i);
    if (amount && Number(amount[1]) > 0) {
      out.budget = Number(amount[1]);
      continue;
    }
    const by = parseDeadline(clause.replace(/^(?:arriv(?:e|es|ing)\s+)?(?:by\s+)?/i, ''));
    if (by) {
      out.by = by;
      continue;
    }
    const item = clause.toLowerCase().replace(/^(?:(?:[a-z'-]+\s+)?already (?:has|owns)|no|skip|without)\s+(?:(?:the|an?)\s+)?/, '');
    const match = [item.replace(/s$/, ''), item].find(w => words.has(w));
    if (match) out.skip.push(match);
    else out.unknown.push(clause);
  }
  return out;
}

export const mentions = (p: Product, word: string) =>
  [p.name, p.type, ...p.tags].some(text => text.toLowerCase().includes(word.toLowerCase()));
