import type { Language } from '../types';

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getOffsetDateISO(daysOffset: number): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + daysOffset);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatFriendlyDate(
  isoDate: string,
  lang: Language,
  labels: { today: string; yesterday: string; tomorrow: string }
): string {
  const today = getTodayISO();
  const yesterday = getOffsetDateISO(-1);
  const tomorrow = getOffsetDateISO(1);

  if (isoDate === today) return labels.today;
  if (isoDate === yesterday) return labels.yesterday;
  if (isoDate === tomorrow) return labels.tomorrow;

  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;

  const locale = lang === 'mr' ? 'mr-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
  try {
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
      year: parsed.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
    }).format(parsed);
  } catch {
    return isoDate;
  }
}

export function createId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
