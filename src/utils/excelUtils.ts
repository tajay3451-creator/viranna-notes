import * as XLSX from 'xlsx';
import type { BackupPayload, CardColor, FlatExcelRow, Language, NoteCard, NoteCategory } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { createId, getTodayISO } from './dateUtils';

const COLOR_ROTATION: CardColor[] = ['yellow', 'green', 'blue', 'pink', 'orange', 'white'];

export function flattenNotesToRows(notes: NoteCard[]): FlatExcelRow[] {
  const rows: FlatExcelRow[] = [];
  for (const card of notes) {
    if (card.archived) continue;
    if (card.items.length === 0) {
      rows.push({
        cardId: card.id,
        itemId: '',
        date: card.date,
        category: card.category,
        cardTitle: card.title,
        text: card.bodyText ?? '',
        done: false,
        amount: '',
        color: card.color,
        listType: card.listType,
      });
    } else {
      for (const item of card.items) {
        rows.push({
          cardId: card.id,
          itemId: item.id,
          date: card.date,
          category: card.category,
          cardTitle: card.title,
          text: item.text,
          done: item.done,
          amount: item.amount ?? '',
          color: card.color,
          listType: card.listType,
        });
      }
      if (card.bodyText?.trim()) {
        rows.push({
          cardId: card.id,
          itemId: '__body__',
          date: card.date,
          category: card.category,
          cardTitle: card.title,
          text: card.bodyText.trim(),
          done: false,
          amount: '',
          color: card.color,
          listType: 'text',
        });
      }
    }
  }
  return rows;
}

function buildSheetData(notes: NoteCard[], lang: Language) {
  const t = TRANSLATIONS[lang];
  return notes
    .filter((c) => !c.archived)
    .flatMap((card) => {
      const itemRows = card.items.map((item) => ({
        [t.colDate]: card.date,
        [t.colCategory]: t.categories[card.category],
        [t.colCard]: card.title,
        [t.colNote]: item.text,
        [t.colStatus]: item.done ? t.done : t.pending,
        [t.colAmount]: item.amount ?? '',
      }));
      if (card.bodyText?.trim()) {
        itemRows.push({
          [t.colDate]: card.date,
          [t.colCategory]: t.categories[card.category],
          [t.colCard]: card.title,
          [t.colNote]: card.bodyText.trim(),
          [t.colStatus]: t.pending,
          [t.colAmount]: '',
        });
      }
      return itemRows;
    });
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function textToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  return arrayBufferToBase64(bytes.buffer as ArrayBuffer);
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportNotesToXlsx(notes: NoteCard[], lang: Language) {
  const t = TRANSLATIONS[lang];
  const rows = buildSheetData(notes, lang);
  const worksheet =
    rows.length > 0
      ? XLSX.utils.json_to_sheet(rows)
      : XLSX.utils.aoa_to_sheet([[t.colDate, t.colCategory, t.colCard, t.colNote, t.colStatus, t.colAmount]]);

  // Comfortable column widths for Devanagari & English
  worksheet['!cols'] = [
    { wch: 14 }, // Date
    { wch: 16 }, // Category
    { wch: 24 }, // Card Title
    { wch: 40 }, // Point / Note
    { wch: 12 }, // Status
    { wch: 16 }, // Amount / Qty
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Daily Notes');

  const filename = `viranna-notes-${getTodayISO()}.xlsx`;
  if (window.VirannaAndroid?.saveBase64File) {
    const base64 = XLSX.write(workbook, { bookType: 'xlsx', type: 'base64' }) as string;
    window.VirannaAndroid.saveBase64File(
      filename,
      base64,
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    return;
  }
  XLSX.writeFile(workbook, filename, { bookType: 'xlsx' });
}

export function exportNotesToCsv(notes: NoteCard[], lang: Language) {
  const t = TRANSLATIONS[lang];
  const rows = buildSheetData(notes, lang);
  const worksheet =
    rows.length > 0
      ? XLSX.utils.json_to_sheet(rows)
      : XLSX.utils.aoa_to_sheet([[t.colDate, t.colCategory, t.colCard, t.colNote, t.colStatus, t.colAmount]]);

  const csvBody = XLSX.utils.sheet_to_csv(worksheet);
  // Prepend UTF-8 BOM so Microsoft Excel renders Marathi & Hindi Devanagari correctly
  const bom = '\uFEFF';
  const filename = `viranna-notes-${getTodayISO()}.csv`;
  if (window.VirannaAndroid?.saveBase64File) {
    window.VirannaAndroid.saveBase64File(filename, textToBase64(bom + csvBody), 'text/csv');
    return;
  }
  const blob = new Blob([bom + csvBody], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, filename);
}

export function exportBackupJson(notes: NoteCard[], language: Language) {
  const payload: BackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    language,
    notes,
  };
  const jsonText = JSON.stringify(payload, null, 2);
  const filename = `viranna-notes-backup-${getTodayISO()}.json`;
  if (window.VirannaAndroid?.saveBase64File) {
    window.VirannaAndroid.saveBase64File(filename, textToBase64(jsonText), 'application/json');
    return;
  }
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  downloadBlob(blob, filename);
}

function normalizeCategory(raw: string): NoteCategory {
  const value = raw.trim().toLowerCase();
  if (!value) return 'other';
  if (/(market|bazaar|grocery|shop|बाजार|बाज़ार|किराणा|किराना|दुकान)/.test(value)) return 'market';
  if (/(home|house|घर|गृह|family)/.test(value)) return 'home';
  if (/(work|farm|office|काम|शेती|खेती|ऑफिस)/.test(value)) return 'work';
  if (/(health|doctor|med|आरोग्य|सेहत|औषध|दवा|डॉक्टर)/.test(value)) return 'health';
  if (/(bill|expense|money|pay|बिल|खर्च|पैसे|रक्कम)/.test(value)) return 'bills';
  return 'other';
}

function normalizeDone(raw: unknown): boolean {
  if (typeof raw === 'boolean') return raw;
  const s = String(raw ?? '').trim().toLowerCase();
  return /^(done|complete|completed|yes|true|1|पूर्ण|पूरा|पूरे|झाले|हो गया|✓|✔|☑)$/.test(s);
}

function normalizeDate(raw: unknown): string {
  if (!raw) return getTodayISO();
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    const y = raw.getFullYear();
    const m = String(raw.getMonth() + 1).padStart(2, '0');
    const d = String(raw.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const s = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  // Support DD/MM/YYYY or DD-MM-YYYY
  const dmy = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmy) {
    const [, d, m, y] = dmy;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  const parsed = new Date(s);
  if (!Number.isNaN(parsed.getTime())) {
    return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`;
  }
  return getTodayISO();
}

function pickField(row: Record<string, unknown>, candidates: string[]): string {
  const keys = Object.keys(row);
  for (const candidate of candidates) {
    const found = keys.find((k) => k.trim().toLowerCase().includes(candidate.toLowerCase()));
    if (found !== undefined && row[found] !== undefined && row[found] !== null) {
      return String(row[found]).trim();
    }
  }
  return '';
}

export async function importNotesFromSpreadsheet(
  file: File,
  fallbackLang: Language
): Promise<{ cards: NoteCard[]; itemCount: number }> {
  const buffer = await file.arrayBuffer();
  const isCsv = file.name.toLowerCase().endsWith('.csv');

  let workbook: XLSX.WorkBook;
  if (isCsv) {
    const decoder = new TextDecoder('utf-8');
    const text = decoder.decode(buffer).replace(/^\uFEFF/, '');
    workbook = XLSX.read(text, { type: 'string' });
  } else {
    workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
  }

  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) throw new Error('Empty workbook');
  const sheet = workbook.Sheets[firstSheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });

  if (rawRows.length === 0) {
    return { cards: [], itemCount: 0 };
  }

  const t = TRANSLATIONS[fallbackLang];
  const grouped = new Map<string, NoteCard>();
  let itemCount = 0;

  rawRows.forEach((row, index) => {
    const noteText = pickField(row, ['point', 'note', 'task', 'item', 'मुद्दा', 'नोंद', 'नोट', 'काम', 'बात']);
    const titleRaw = pickField(row, ['card', 'title', 'list', 'यादी', 'शीर्षक', 'सूची']);
    const dateRaw = pickField(row, ['date', 'तारीख', 'दिनांक']);
    const categoryRaw = pickField(row, ['category', 'type', 'प्रकार', 'श्रेणी']);
    const statusRaw = pickField(row, ['status', 'done', 'स्थिती', 'स्थिति']);
    const amountRaw = pickField(row, ['amount', 'qty', 'quantity', 'price', 'रक्कम', 'रकम', 'प्रमाण', 'मात्रा']);

    if (!noteText && !titleRaw) return;

    const date = normalizeDate(dateRaw);
    const category = normalizeCategory(categoryRaw);
    const title = titleRaw || `${t.categories[category]} (${date})`;
    const groupKey = `${date}::${title}`;

    if (!grouped.has(groupKey)) {
      const now = new Date().toISOString();
      grouped.set(groupKey, {
        id: createId('imp'),
        title,
        date,
        category,
        color: COLOR_ROTATION[(grouped.size + index) % COLOR_ROTATION.length],
        listType: 'checklist',
        items: [],
        pinned: false,
        archived: false,
        createdAt: now,
        updatedAt: now,
      });
    }

    const card = grouped.get(groupKey)!;
    if (noteText) {
      card.items.push({
        id: createId('item'),
        text: noteText,
        done: normalizeDone(statusRaw),
        amount: amountRaw || undefined,
      });
      itemCount += 1;
    }
  });

  return { cards: Array.from(grouped.values()), itemCount };
}

export async function importBackupFromJson(file: File): Promise<NoteCard[]> {
  const text = await file.text();
  const parsed = JSON.parse(text) as Partial<BackupPayload> | NoteCard[];
  const rawList = Array.isArray(parsed) ? parsed : parsed.notes;
  if (!Array.isArray(rawList)) {
    throw new Error('Invalid backup format');
  }
  return rawList.filter((item): item is NoteCard => Boolean(item && typeof item.id === 'string' && Array.isArray(item.items)));
}
