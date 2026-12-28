import type { Occasion, Person } from '../types';
import { DAY, MONTHS, TODAY, nextDate } from './dates';

const WINDOW = 30; // days ahead

export const daysUntil = (o: Occasion) => Math.round((nextDate(o.month, o.day) - TODAY) / DAY);

export const whenText = (days: number) => (days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`);

/** Aim for the day before, unless the occasion is today or tomorrow. */
export const giftDeadline = (o: Occasion) => nextDate(o.month, o.day) - (daysUntil(o) > 1 ? DAY : 0);

export function upcoming(people: Person[]) {
  return people
    .filter(p => p.use.reminders)
    .flatMap(person => person.occasions.map(occasion => ({ person, occasion, days: daysUntil(occasion) })))
    .filter(r => r.days <= WINDOW)
    .sort((a, b) => a.days - b.days);
}

/** The person's last request, reworded for this occasion and its deadline. */
export function reminderRequest(person: Person, o: Occasion) {
  const due = new Date(giftDeadline(o));
  const by = `arriving by ${MONTHS[due.getUTCMonth()]} ${due.getUTCDate()}`;
  let text = person.request.replace(/^\s*[\w']+\s+gift/i, `${o.label} gift`);
  if (!/^\w+ gift/i.test(text)) text = `${o.label} gift for ${person.name}, ${text}`;
  const old = /arriving by [^,]+?(?=\s+in \d{5}\b|,|$)/i;
  return old.test(text) ? text.replace(old, by) : `${text}, ${by}`;
}
