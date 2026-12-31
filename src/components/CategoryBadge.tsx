import {
  Briefcase,
  HeartPulse,
  Home,
  Receipt,
  ShoppingBasket,
  Tag,
} from 'lucide-react';
import type { NoteCategory } from '../types';

export function CategoryIcon({
  category,
  className = 'w-4 h-4',
}: {
  category: NoteCategory;
  className?: string;
}) {
  switch (category) {
    case 'market':
      return <ShoppingBasket className={className} />;
    case 'home':
      return <Home className={className} />;
    case 'work':
      return <Briefcase className={className} />;
    case 'health':
      return <HeartPulse className={className} />;
    case 'bills':
      return <Receipt className={className} />;
    default:
      return <Tag className={className} />;
  }
}

export function IndiaFlag({ className = 'w-5 h-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 16"
      className={`${className} rounded-[2px] border border-black/10 shrink-0`}
      aria-hidden="true"
    >
      <rect width="24" height="5.33" y="0" fill="#FF9933" />
      <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
      <rect width="24" height="5.33" y="10.67" fill="#138808" />
      <circle cx="12" cy="8" r="1.9" fill="none" stroke="#000080" strokeWidth="0.8" />
      <circle cx="12" cy="8" r="0.5" fill="#000080" />
    </svg>
  );
}

export function EnglishFlag({ className = 'w-5 h-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 16"
      className={`${className} rounded-[2px] border border-black/10 shrink-0`}
      aria-hidden="true"
    >
      <rect width="24" height="16" fill="#1E3A8A" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#DC2626" strokeWidth="1.4" />
      <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="4.6" />
      <path d="M12 0V16M0 8H24" stroke="#DC2626" strokeWidth="2.6" />
    </svg>
  );
}
