export type Category = { name: string; short: string; budget: number; example: string; pattern: RegExp };

export const CATEGORIES: Category[] = [
  {
    name: 'Camping & Outdoors', short: 'Camping', budget: 50, pattern: /camp|outdoor|hik/i,
    example: 'Birthday gift for my brother Leo who loves camping, under $50, arriving by Friday in 94704',
  },
  {
    name: 'Home Coffee Bar', short: 'Coffee', budget: 75, pattern: /coffee|espresso|pour-over|barista/i,
    example: 'Anniversary gift for my partner who loves coffee, under $75, arriving by Friday in 94704',
  },
  {
    name: 'Cozy Gaming', short: 'Gaming', budget: 60, pattern: /gam(e|ing)|nintendo|playstation|xbox/i,
    example: 'Graduation gift for my cousin who loves gaming, under $60, arriving by Friday in 94704',
  },
  {
    name: 'Self-Care & Beauty', short: 'Self-care', budget: 35, pattern: /skin|beauty|self.care|spa/i,
    example: 'Birthday gift for my sister who loves skincare, under $35, arriving by Friday in 94704',
  },
  {
    name: 'Fitness & Wellness', short: 'Fitness', budget: 50, pattern: /fitness|wellness|yoga|workout|exercise/i,
    example: 'Birthday gift for my dad who loves fitness, under $50, arriving by Friday in 94704',
  },
  {
    name: 'Kids STEM', short: 'Kids STEM', budget: 40, pattern: /kid|stem|science|robot|niece|nephew/i,
    example: 'Holiday gift for my 8-year-old niece who loves science, under $40, arriving by Friday in 94704',
  },
];

export const categoryFor = (text: string) => CATEGORIES.find(c => c.pattern.test(text));
