import type { CardColor } from '../types';

export interface ColorTheme {
  id: CardColor;
  bg: string;
  border: string;
  swatch: string;
  chipBg: string;
  divider: string;
}

export const CARD_COLORS: ColorTheme[] = [
  {
    id: 'white',
    bg: 'bg-white',
    border: 'border-stone-200/90',
    swatch: 'bg-white border-stone-300',
    chipBg: 'bg-stone-100 text-stone-700',
    divider: 'border-stone-100',
  },
  {
    id: 'yellow',
    bg: 'bg-[#FEF6CC]',
    border: 'border-[#F2DE88]',
    swatch: 'bg-[#FDE68A] border-[#EAB308]/40',
    chipBg: 'bg-amber-200/60 text-amber-900',
    divider: 'border-amber-200/80',
  },
  {
    id: 'green',
    bg: 'bg-[#E3F8EA]',
    border: 'border-[#B6E6C6]',
    swatch: 'bg-[#BBF7D0] border-[#22C55E]/40',
    chipBg: 'bg-emerald-200/60 text-emerald-900',
    divider: 'border-emerald-200/80',
  },
  {
    id: 'blue',
    bg: 'bg-[#E5F1FE]',
    border: 'border-[#BBD6FA]',
    swatch: 'bg-[#BFDBFE] border-[#3B82F6]/40',
    chipBg: 'bg-blue-200/60 text-blue-900',
    divider: 'border-blue-200/80',
  },
  {
    id: 'pink',
    bg: 'bg-[#FDE8F2]',
    border: 'border-[#F7C3DC]',
    swatch: 'bg-[#FBCFE8] border-[#EC4899]/40',
    chipBg: 'bg-pink-200/60 text-pink-900',
    divider: 'border-pink-200/80',
  },
  {
    id: 'orange',
    bg: 'bg-[#FFF0DF]',
    border: 'border-[#F8D0A5]',
    swatch: 'bg-[#FED7AA] border-[#F97316]/40',
    chipBg: 'bg-orange-200/60 text-orange-900',
    divider: 'border-orange-200/80',
  },
];

export function getColorTheme(color: CardColor): ColorTheme {
  return CARD_COLORS.find((c) => c.id === color) ?? CARD_COLORS[0];
}
