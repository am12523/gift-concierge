import type { Person } from '../types';

// Made-up people for the demo.
export const PEOPLE: Person[] = [
  {
    id: 'leo', name: 'Leo', relation: 'brother', aliases: [],
    request: 'Birthday gift for my brother Leo who loves camping, under $50, arriving by Friday in 94704',
    interests: ['camping', 'hiking', 'outdoors', 'road trips', 'backyard', 'everyday'],
    gifts: [
      { id: 'leo-1', name: 'Ozark Trail LED Lantern', type: 'lantern', occasion: 'Birthday', date: 'Dec 2025' },
      { id: 'leo-2', name: 'Coleman Sleeping Bag', type: 'sleeping bag', occasion: 'Holiday', date: 'Dec 2024' },
    ],
    tone: 'Playful',
    occasions: [{ id: 'leo-bday', label: 'Birthday', month: 12, day: 12 }],
    use: { interests: true, gifts: true, skipRepeats: true, tone: true, reminders: true },
  },
  {
    id: 'mom', name: 'Mom', relation: 'mom', aliases: ['mother', 'mum'],
    request: 'Holiday gift for my mom who loves coffee, under $75, arriving by Friday in 94704',
    interests: ['coffee', 'home barista', 'tea'],
    gifts: [{ id: 'mom-1', name: 'Bodum Kenya French Press', type: 'french press', occasion: "Mother's Day", date: 'May 2026' }],
    tone: 'Respectful',
    occasions: [],
    use: { interests: true, gifts: true, skipRepeats: true, tone: true, reminders: false },
  },
];
