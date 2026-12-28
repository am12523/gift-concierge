import {
  Armchair, BatteryCharging, Bath, Blocks, Bot, Briefcase, Coffee, CupSoda, Dumbbell, FlaskConical, Gift, Hand, Headphones, Lamp,
  Lightbulb, Microscope, Mouse, Scale, Tent, Undo2, Watch, Wind,
} from 'lucide-react';
import type { GiftMemory } from '../useGiftMemory';
import type { Product } from '../types';

const ICONS: Record<string, typeof Gift> = {
  lantern: Lamp, headlamp: Lightbulb, 'LED lights': Lightbulb, drinkware: CupSoda, hammock: Tent, 'camp chair': Armchair,
  'french press': Coffee, 'pour-over': Coffee, 'milk frother': Coffee, grinder: Coffee, 'heated mug': Coffee,
  'cold brew maker': Coffee, 'coffee maker': Coffee, headset: Headphones, 'charging station': BatteryCharging,
  'console case': Briefcase, 'gaming mouse': Mouse, 'circuits kit': FlaskConical, 'building set': Blocks,
  'science kit': FlaskConical, 'crystal kit': FlaskConical, 'coding robot': Bot, microscope: Microscope, 'hair tool': Wind,
  'body care set': Bath, 'bath set': Bath, 'massage gun': Hand, 'yoga mat': Dumbbell, 'resistance bands': Dumbbell,
  'foam roller': Dumbbell, 'smart scale': Scale, 'fitness tracker': Watch,
};

export function ProductIcon({ product }: { product: Product }) {
  const Icon = ICONS[product.type] ?? Gift;
  return (
    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-tint text-brand">
      <Icon className="h-7 w-7" strokeWidth={1.6} aria-hidden />
    </div>
  );
}

type ToggleProps = { label: string; detail: string; checked: boolean; disabled?: boolean; onChange: (on: boolean) => void };

export function Toggle({ label, detail, checked, disabled, onChange }: ToggleProps) {
  return (
    <div className={`flex items-start justify-between gap-3 py-2.5 ${disabled ? 'opacity-45' : ''}`}>
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="hint">{detail}</p>
      </div>
      <button
        type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`mt-0.5 h-6 w-11 shrink-0 rounded-full p-0.5 transition ${checked ? 'bg-brand' : 'bg-stone-300'}`}
      >
        <span className={`block h-5 w-5 rounded-full bg-white transition-transform ${checked ? 'translate-x-5' : ''}`} />
      </button>
    </div>
  );
}

export function Initial({ name }: { name: string }) {
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-tint text-xs font-bold text-brand">{name[0]}</span>
  );
}

export function UndoBar({ memory }: { memory: GiftMemory }) {
  if (!memory.undo) return null;
  return (
    <div role="status" className="flex items-center justify-between gap-2 rounded-xl bg-ink px-4 py-2.5 text-xs text-white">
      <span>{memory.undo.label}</span>
      <button type="button" onClick={memory.undoLast} className="inline-flex items-center gap-1 font-semibold text-accent">
        <Undo2 className="h-3.5 w-3.5" /> Undo
      </button>
    </div>
  );
}

export const money = (n: number) => `$${n.toFixed(2)}`;
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
