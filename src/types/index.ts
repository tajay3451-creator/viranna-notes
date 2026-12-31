export type Language = 'mr' | 'hi' | 'en';

export type ThemeMode = 'light' | 'dark' | 'system';

export type CardColor = 'white' | 'yellow' | 'green' | 'blue' | 'pink' | 'orange';

export type ListType = 'checklist' | 'bullet' | 'text';

export type NoteCategory = 'home' | 'market' | 'work' | 'health' | 'bills' | 'other';

export const CATEGORY_LIST: NoteCategory[] = ['market', 'home', 'work', 'health', 'bills', 'other'];

export type ViewMode = 'cards' | 'excel';

export type FilterMode = 'all' | 'today' | 'pending' | 'done' | 'pinned' | 'archived';

export interface NoteItem {
  id: string;
  text: string;
  done: boolean;
  amount?: string;
}

export interface NoteImage {
  id: string;
  dataUrl: string; // compressed image or drawing PNG data URL
  kind: 'photo' | 'drawing';
  createdAt: string;
}

export interface NoteCard {
  id: string;
  title: string;
  bodyText?: string; // freeform text note content
  date: string; // YYYY-MM-DD
  category: NoteCategory;
  color: CardColor;
  listType: ListType;
  items: NoteItem[];
  images?: NoteImage[];
  pinned: boolean;
  archived: boolean;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

export interface FlatExcelRow {
  cardId: string;
  itemId: string;
  date: string;
  category: NoteCategory;
  cardTitle: string;
  text: string;
  done: boolean;
  amount: string;
  color: CardColor;
  listType: ListType;
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
  language: Language;
  notes: NoteCard[];
}
