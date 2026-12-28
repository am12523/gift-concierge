export type Product = {
  id: string;
  category: string;
  name: string;
  type: string;
  tags: string[];
  price: number;
  rating: number;
  reviews: number;
  seller: string;
  inStock: boolean;
  arrives: string;
  url: string;
  trend: { us: number | null; ca: number | null; growth: number | null };
};

export type Tone = 'Playful' | 'Warm' | 'Respectful';

export type GiftRequest = {
  text: string;
  category: string;
  budget: number;
  zip: string;
  by: number; // deadline, ms UTC at midnight
  occasion: string;
  name: string;
  relation: string;
  age: number | null;
  skip: string[]; // words the shopper asked to leave out
};

export type PastGift = { id: string; name: string; type: string; occasion: string; date: string };
export type Occasion = { id: string; label: string; month: number; day: number };

export type Person = {
  id: string;
  name: string;
  relation: string;
  aliases: string[];
  request: string; // what the shopper last asked for
  interests: string[];
  gifts: PastGift[];
  tone: Tone | null;
  occasions: Occasion[];
  use: { interests: boolean; gifts: boolean; skipRepeats: boolean; tone: boolean; reminders: boolean };
};

export type CartItem = { product: Product; request: GiftRequest; note: string; tone: Tone; memoryPaused: boolean };
