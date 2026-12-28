import type { Product } from '../types';

// Same scoring as ranking/engine.py. tests/ranking.test.ts checks the two agree.
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const round = (x: number, places: number) => Number(x.toFixed(places));

export function score(p: Product, budget: number, interests: string[]) {
  const { us, ca, growth } = p.trend;
  const level = us != null && ca != null ? 0.7 * us + 0.3 * ca : us ?? ca ?? 0;
  const interest = interests.length ? interests.filter(i => p.tags.includes(i)).length / interests.length : 0.5;
  const trend = 0.85 * clamp(level / 100) + 0.15 * clamp((growth ?? 0) / 100);
  const rating = clamp((p.rating - 3) / 2);
  const reviews = clamp(Math.log10(p.reviews + 1) / Math.log10(10_001));
  const fit = clamp(1 - p.price / budget);
  return round(0.3 * interest + 0.3 * trend + 0.25 * rating + 0.1 * reviews + 0.05 * fit, 4);
}

export function rank(products: Product[], budget: number, interests: string[]) {
  const picks = products.map(p => ({ p, score: score(p, budget, interests), trend: round(p.trend.us ?? 0, 2) }));
  type Pick = (typeof picks)[number];
  const order = (a: Pick, b: Pick) => b.score - a.score || b.p.reviews - a.p.reviews || a.p.price - b.p.price;
  picks.sort(order);

  // When a trendier item is rated below 4.5 and its neighbor is rated higher, favor the neighbor.
  for (let i = 1; i < picks.length; i++) {
    const [a, b] = [picks[i - 1], picks[i]];
    if (a.trend === b.trend) continue;
    const [trendy, other] = a.trend > b.trend ? [a, b] : [b, a];
    if (trendy.p.rating < 4.5 && other.p.rating > trendy.p.rating) other.score = round(Math.min(1, other.score + 0.05), 4);
  }
  return picks.sort(order).map(x => x.p);
}
