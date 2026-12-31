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
    bg: 'bg-white dark:bg-[#232220]',
    border: 'border-stone-200/90 dark:border-stone-700/80',
    swatch: 'bg-white border-stone-300 dark:bg-[#2E2D2A] dark:border-stone-500',
    chipBg: 'bg-stone-100 text-stone-700 dark:bg-stone-700/70 dark:text-stone-200',
    divider: 'border-stone-100 dark:border-stone-700/70',
  },
  {
    id: 'yellow',
    bg: 'bg-[#FEF6CC] dark:bg-[#362E14]',
    border: 'border-[#F2DE88] dark:border-[#6B5A1F]',
    swatch: 'bg-[#FDE68A] border-[#EAB308]/40 dark:bg-[#7A641B] dark:border-amber-400/50',
    chipBg: 'bg-amber-200/60 text-amber-900 dark:bg-amber-500/25 dark:text-amber-200',
    divider: 'border-amber-200/80 dark:border-amber-500/25',
  },
  {
    id: 'green',
    bg: 'bg-[#E3F8EA] dark:bg-[#173022]',
    border: 'border-[#B6E6C6] dark:border-[#2C6142]',
    swatch: 'bg-[#BBF7D0] border-[#22C55E]/40 dark:bg-[#246640] dark:border-emerald-400/50',
    chipBg: 'bg-emerald-200/60 text-emerald-900 dark:bg-emerald-500/25 dark:text-emerald-200',
    divider: 'border-emerald-200/80 dark:border-emerald-500/25',
  },
  {
    id: 'blue',
    bg: 'bg-[#E5F1FE] dark:bg-[#18293D]',
    border: 'border-[#BBD6FA] dark:border-[#2D4F76]',
    swatch: 'bg-[#BFDBFE] border-[#3B82F6]/40 dark:bg-[#244D7C] dark:border-blue-400/50',
    chipBg: 'bg-blue-200/60 text-blue-900 dark:bg-blue-500/25 dark:text-blue-200',
    divider: 'border-blue-200/80 dark:border-blue-500/25',
  },
  {
    id: 'pink',
    bg: 'bg-[#FDE8F2] dark:bg-[#3A1E2D]',
    border: 'border-[#F7C3DC] dark:border-[#703655]',
    swatch: 'bg-[#FBCFE8] border-[#EC4899]/40 dark:bg-[#7A2E57] dark:border-pink-400/50',
    chipBg: 'bg-pink-200/60 text-pink-900 dark:bg-pink-500/25 dark:text-pink-200',
    divider: 'border-pink-200/80 dark:border-pink-500/25',
  },
  {
    id: 'orange',
    bg: 'bg-[#FFF0DF] dark:bg-[#3A2717]',
    border: 'border-[#F8D0A5] dark:border-[#734A26]',
    swatch: 'bg-[#FED7AA] border-[#F97316]/40 dark:bg-[#824E20] dark:border-orange-400/50',
    chipBg: 'bg-orange-200/60 text-orange-900 dark:bg-orange-500/25 dark:text-orange-200',
    divider: 'border-orange-200/80 dark:border-orange-500/25',
  },
];

export function getColorTheme(color: CardColor): ColorTheme {
  return CARD_COLORS.find((c) => c.id === color) ?? CARD_COLORS[0];
}
