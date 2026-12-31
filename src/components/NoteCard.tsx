import { useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  Calendar,
  Check,
  Palette,
  Pencil,
  Pin,
  Plus,
  Trash2,
} from 'lucide-react';
import type { CardColor, Language, NoteCard } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { CARD_COLORS, getColorTheme } from '../utils/colors';
import { formatFriendlyDate } from '../utils/dateUtils';
import { CategoryIcon } from './CategoryBadge';

interface NoteCardProps {
  note: NoteCard;
  language: Language;
  onToggleItem: (noteId: string, itemId: string) => void;
  onQuickAddItem: (noteId: string, text: string) => void;
  onTogglePin: (noteId: string) => void;
  onToggleArchive: (noteId: string) => void;
  onChangeColor: (noteId: string, color: CardColor) => void;
  onDelete: (noteId: string) => void;
  onEdit: (note: NoteCard) => void;
}

export function NoteCardView({
  note,
  language,
  onToggleItem,
  onQuickAddItem,
  onTogglePin,
  onToggleArchive,
  onChangeColor,
  onDelete,
  onEdit,
}: NoteCardProps) {
  const t = TRANSLATIONS[language];
  const theme = getColorTheme(note.color);
  const [showColors, setShowColors] = useState(false);
  const [inlineText, setInlineText] = useState('');

  const totalCount = note.items.length;
  const doneCount = note.items.filter((i) => i.done).length;
  const progressPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const dateLabel = formatFriendlyDate(note.date, language, {
    today: t.today,
    yesterday: t.yesterday,
    tomorrow: t.tomorrow,
  });

  const handleInlineAdd = () => {
    const cleaned = inlineText.trim();
    if (!cleaned) return;
    onQuickAddItem(note.id, cleaned);
    setInlineText('');
  };

  return (
    <article
      className={`group relative rounded-3xl border ${theme.bg} ${theme.border} note-card-shadow flex flex-col overflow-visible`}
    >
      {/* Card Header */}
      <div className="px-4 pt-4 pb-2 flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => onEdit(note)}
          className="flex-1 text-left cursor-pointer min-w-0"
        >
          <div className="flex flex-wrap items-center gap-1.5 mb-2">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-semibold ${theme.chipBg}`}
            >
              <CategoryIcon category={note.category} className="w-3.5 h-3.5" />
              <span>{t.categories[note.category]}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-medium bg-black/5 text-stone-600">
              <Calendar className="w-3 h-3" />
              <span>{dateLabel}</span>
            </span>
          </div>
          <h3 className="text-lg font-bold text-stone-900 leading-snug break-words text-devanagari">
            {note.title}
          </h3>
        </button>

        {/* Big Pin Button */}
        <button
          type="button"
          onClick={() => onTogglePin(note.id)}
          title={note.pinned ? t.unpin : t.pin}
          aria-label={note.pinned ? t.unpin : t.pin}
          aria-pressed={note.pinned}
          className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all cursor-pointer shrink-0 ${
            note.pinned
              ? 'bg-stone-900 text-amber-300 shadow-xs'
              : 'text-stone-500 hover:bg-black/8 hover:text-stone-900'
          }`}
        >
          <Pin className={`w-4 h-4 ${note.pinned ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Checklist / Bullet Progress bar for checklists */}
      {note.listType === 'checklist' && totalCount > 0 && (
        <div className="px-4 pb-2 flex items-center gap-2.5">
          <div className="flex-1 h-1.5 rounded-full bg-black/8 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="text-xs font-semibold text-stone-600 whitespace-nowrap">
            {t.itemsDone
              .replace('{done}', String(doneCount))
              .replace('{total}', String(totalCount))}
          </span>
        </div>
      )}

      {/* Items List */}
      <div className="px-3 py-1 flex-1">
        {note.items.length === 0 ? (
          <p className="text-sm text-stone-500 px-2 py-3 italic">{t.noItems}</p>
        ) : (
          <ul className="space-y-1">
            {note.items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onToggleItem(note.id, item.id)}
                  className="w-full flex items-start gap-2.5 px-2 py-2 rounded-xl hover:bg-black/5 transition-colors text-left cursor-pointer min-h-[42px]"
                  aria-pressed={item.done}
                >
                  {note.listType === 'checklist' ? (
                    <span
                      className={`mt-0.5 w-5.5 h-5.5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                        item.done
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-white/90 border-stone-400'
                      }`}
                    >
                      {item.done && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                    </span>
                  ) : (
                    <span
                      className={`mt-2.5 w-2 h-2 rounded-full shrink-0 ml-1.5 ${
                        item.done ? 'bg-stone-400' : 'bg-stone-800'
                      }`}
                    />
                  )}
                  <span className="flex-1 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 min-w-0">
                    <span
                      className={`text-[15px] leading-snug break-words text-devanagari ${
                        item.done ? 'line-through text-stone-400' : 'text-stone-800 font-medium'
                      }`}
                    >
                      {item.text}
                    </span>
                    {item.amount && (
                      <span
                        className={`px-2 py-0.5 rounded-lg text-xs font-semibold shrink-0 ${
                          item.done
                            ? 'bg-black/5 text-stone-400'
                            : 'bg-white/75 text-stone-700 border border-black/8'
                        }`}
                      >
                        {item.amount}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Quick Inline Add Item (hidden for archived cards) */}
        {!note.archived && (
          <div className="mt-1 px-1 pb-1.5 flex items-center gap-1.5">
            <input
              type="text"
              value={inlineText}
              onChange={(e) => setInlineText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleInlineAdd();
                }
              }}
              placeholder={t.addInlinePlaceholder}
              className="flex-1 bg-transparent hover:bg-black/4 focus:bg-white/80 rounded-xl px-2.5 py-2 text-sm text-stone-800 placeholder:text-stone-500/80 focus:outline-none focus:ring-1 focus:ring-stone-300 transition-colors min-w-0 text-devanagari"
            />
            {inlineText.trim() && (
              <button
                type="button"
                onClick={handleInlineAdd}
                aria-label={t.addPoint}
                className="w-8 h-8 rounded-xl bg-stone-900 text-white flex items-center justify-center hover:bg-stone-700 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Card Action Bar (Always visible for first-time / touch accessibility!) */}
      <div
        className={`relative px-3 py-2 border-t ${theme.divider} flex items-center justify-between gap-1`}
      >
        <div className="flex items-center gap-0.5">
          {/* Edit */}
          <button
            type="button"
            onClick={() => onEdit(note)}
            title={t.edit}
            aria-label={t.edit}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-stone-600 hover:bg-black/8 hover:text-stone-900 transition-colors cursor-pointer"
          >
            <Pencil className="w-4 h-4" />
          </button>

          {/* Color Palette Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowColors((prev) => !prev)}
              title={t.changeColor}
              aria-label={t.changeColor}
              aria-expanded={showColors}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-stone-600 hover:bg-black/8 hover:text-stone-900 transition-colors cursor-pointer"
            >
              <Palette className="w-4 h-4" />
            </button>

            {showColors && (
              <div
                className="absolute bottom-11 left-0 z-20 bg-white border border-stone-200 shadow-lg rounded-2xl p-2 flex items-center gap-1.5 animate-fade-up"
                onMouseLeave={() => setShowColors(false)}
              >
                {CARD_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      onChangeColor(note.id, c.id);
                      setShowColors(false);
                    }}
                    aria-label={c.id}
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center cursor-pointer transition-transform hover:scale-110 ${
                      c.swatch
                    } ${note.color === c.id ? 'ring-2 ring-stone-800 ring-offset-1' : ''}`}
                  >
                    {note.color === c.id && <Check className="w-3.5 h-3.5 text-stone-800" strokeWidth={3} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Archive / Unarchive */}
          <button
            type="button"
            onClick={() => onToggleArchive(note.id)}
            title={note.archived ? t.unarchive : t.archive}
            aria-label={note.archived ? t.unarchive : t.archive}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-stone-600 hover:bg-black/8 hover:text-stone-900 transition-colors cursor-pointer"
          >
            {note.archived ? (
              <ArchiveRestore className="w-4 h-4" />
            ) : (
              <Archive className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Delete */}
        <button
          type="button"
          onClick={() => onDelete(note.id)}
          title={t.delete}
          aria-label={t.delete}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-stone-500 hover:bg-red-100 hover:text-red-700 transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </article>
  );
}
