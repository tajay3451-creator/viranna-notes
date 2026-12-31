export type Language = 'mr' | 'hi' | 'en';

export type CardColor = 'white' | 'yellow' | 'green' | 'blue' | 'pink' | 'orange';

export type ListType = 'checklist' | 'bullet';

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

export interface NoteCard {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  category: NoteCategory;
  color: CardColor;
  listType: ListType;
  items: NoteItem[];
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
