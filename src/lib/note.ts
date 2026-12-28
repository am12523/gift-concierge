import type { GiftRequest, Tone } from '../types';

const GREETING: Record<string, string> = {
  Birthday: 'Happy birthday', Anniversary: 'Happy anniversary', Graduation: 'Congratulations on graduating', Holiday: 'Happy holidays',
};
const PARENTS: Record<string, string> = {
  grandmother: 'Grandma', grandma: 'Grandma', grandfather: 'Grandpa', grandpa: 'Grandpa',
  mother: 'Mom', mom: 'Mom', mum: 'Mum', father: 'Dad', dad: 'Dad',
};

const LINES: Record<string, Record<Tone, string>> = {
  'Camping & Outdoors': {
    Playful: "You bring the marshmallows. I'm guarding my last one this time.",
    Warm: 'I hope this comes along on your next camping trip. Tell me which campsite you pick!',
    Respectful: "I'll bring the tea for our next camping trip. Let's find a sunny spot and sit a little longer this time.",
  },
  'Home Coffee Bar': {
    Playful: 'May your coffee be strong and your mornings be slow.',
    Warm: "Here's to one more slow morning sharing coffee together.",
    Respectful: "Put the coffee on when I come by. I'll bring those little pastries and we can catch up.",
  },
  'Cozy Gaming': {
    Playful: 'One more level? I call player two.',
    Warm: 'I hope we get an evening to play your favorite game together soon.',
    Respectful: "Save me a seat the next time you play. I'd love to learn your favorite game.",
  },
  'Kids STEM': {
    Playful: 'What will you invent first? I want to see your wildest creation!',
    Warm: "I can't wait to see what you build. Show me your first experiment!",
    Respectful: "I'd love to sit down with you and build something together this weekend.",
  },
};
const OTHER: Record<Tone, string> = {
  Playful: 'A little something for your next day off. No sharing required.',
  Warm: 'I picked this with you in mind. I hope it brightens your week.',
  Respectful: "I've been thinking about you. Let's make time for a cup of tea together soon.",
};

export function recipientName(req: GiftRequest) {
  return req.name || PARENTS[req.relation] || '';
}

export function defaultTone(req: GiftRequest): Tone {
  if ((req.age ?? 0) >= 65 || req.relation in PARENTS) return 'Respectful';
  if ((req.age ?? 99) < 18 || /^(brother|sister)$/.test(req.relation)) return 'Playful';
  return 'Warm';
}

export function writeNote(req: GiftRequest, tone: Tone, name = recipientName(req)) {
  const greeting = GREETING[req.occasion] ?? 'Thinking of you';
  const line = (LINES[req.category] ?? OTHER)[tone];
  return `${greeting}${name ? `, ${name}` : ''}${tone === 'Respectful' ? '.' : '!'} ${line}`;
}
