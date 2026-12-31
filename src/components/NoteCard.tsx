import { useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  Brush,
  Calendar,
  Check,
  Palette,
  Pencil,
  Pin,
  Plus,
  Trash2,
} from 'lucide-react';
import type { CardColor, Language, NoteCard, NoteImage } from '../types';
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
  onPreviewImage: (img: NoteImage) => void;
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
  onPreviewImage,
}: NoteCardProps) {
  const t = TRANSLATIONS[language];
  const theme = getColorTheme(note.color);
  const [showColors, setShowColors] = useState(false);
  const [inlineText, setInlineText] = useState('');

  const totalCount = note.items.length;
  const doneCount = note.items.filter((i) => i.done).length;
  const progressPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const images = note.images ?? [];
  const hasBodyText = Boolean(note.bodyText && note.bodyText.trim());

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
      {/* Attached Images & Drawings at top */}
      {images.length > 0 && (
        <div
          className={`grid gap-1 p-1.5 pb-0 ${
            images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
          }`}
        >
          {images.slice(0, 4).map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => onPreviewImage(img)}
              className={`relative rounded-2xl overflow-hidden bg-white border border-black/8 dark:border-white/10 cursor-pointer ${
                images.length === 1 ? 'aspect-[16/10]' : 'aspect-square'
              } ${images.length === 3 && idx === 0 ? 'col-span-2 aspect-[16/9]' : ''}`}
            >
              <img
                src={img.dataUrl}
                alt={img.kind === 'drawing' ? 'Drawing note' : 'Photo'}
                className="w-full h-full object-cover hover:scale-[1.02] transition-transform"
              />
              {img.kind === 'drawing' && (
                <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-stone-900/70 text-white text-[10px] font-semibold">
                  <Brush className="w-3 h-3" />
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Card Header */}
      <div className="px-4 pt-3.5 pb-2 flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => onEdit(note)}
          className="flex-1 text-left cursor-pointer min-w-0"
        >
          <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-semibold ${theme.chipBg}`}
            >
              <CategoryIcon category={note.category} className="w-3.5 h-3.5" />
              <span>{t.categories[note.category]}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-medium bg-black/5 dark:bg-white/10 text-stone-600 dark:text-stone-300">
              <Calendar className="w-3 h-3" />
              <span>{dateLabel}</span>
            </span>
          </div>
          <h3 className="text-lg font-bold text-stone-900 dark:text-stone-50 leading-snug break-words text-devanagari">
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
              ? 'bg-stone-900 dark:bg-amber-400 text-amber-300 dark:text-stone-900 shadow-xs'
              : 'text-stone-500 dark:text-stone-400 hover:bg-black/8 dark:hover:bg-white/10 hover:text-stone-900 dark:hover:text-white'
          }`}
        >
          <Pin className={`w-4 h-4 ${note.pinned ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Checklist Progress bar */}
      {note.listType === 'checklist' && totalCount > 0 && (
        <div className="px-4 pb-2 flex items-center gap-2.5">
          <div className="flex-1 h-1.5 rounded-full bg-black/8 dark:bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-600 dark:bg-emerald-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="text-xs font-semibold text-stone-600 dark:text-stone-300 whitespace-nowrap">
            {t.itemsDone
              .replace('{done}', String(doneCount))
              .replace('{total}', String(totalCount))}
          </span>
        </div>
      )}

      {/* Freeform Text Body */}
      {hasBodyText && (
        <button
          type="button"
          onClick={() => onEdit(note)}
          className="px-4 pb-2.5 text-left w-full cursor-pointer"
        >
          <p className="text-[15px] leading-relaxed text-stone-800 dark:text-stone-200 whitespace-pre-wrap break-words line-clamp-6 text-devanagari">
            {note.bodyText}
          </p>
        </button>
      )}

      {/* Items List */}
      <div className="px-3 py-1 flex-1">
        {note.items.length === 0 ? (
          !hasBodyText && images.length === 0 ? (
            <p className="text-sm text-stone-500 dark:text-stone-400 px-2 py-3 italic">
              {t.noItems}
            </p>
          ) : null
        ) : (
          <ul className="space-y-1">
            {note.items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onToggleItem(note.id, item.id)}
                  className="w-full flex items-start gap-2.5 px-2 py-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/8 transition-colors text-left cursor-pointer min-h-[42px]"
                  aria-pressed={item.done}
                >
                  {note.listType === 'checklist' ? (
                    <span
                      className={`mt-0.5 w-5.5 h-5.5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                        item.done
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-white/90 dark:bg-stone-800 border-stone-400 dark:border-stone-500'
                      }`}
                    >
                      {item.done && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                    </span>
                  ) : (
                    <span
                      className={`mt-2.5 w-2 h-2 rounded-full shrink-0 ml-1.5 ${
                        item.done ? 'bg-stone-400 dark:bg-stone-500' : 'bg-stone-800 dark:bg-stone-200'
                      }`}
                    />
                  )}
                  <span className="flex-1 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 min-w-0">
                    <span
                      className={`text-[15px] leading-snug break-words text-devanagari ${
                        item.done
                          ? 'line-through text-stone-400 dark:text-stone-500'
                          : 'text-stone-800 dark:text-stone-100 font-medium'
                      }`}
                    >
                      {item.text}
                    </span>
                    {item.amount && (
                      <span
                        className={`px-2 py-0.5 rounded-lg text-xs font-semibold shrink-0 ${
                          item.done
                            ? 'bg-black/5 dark:bg-white/5 text-stone-400 dark:text-stone-500'
                            : 'bg-white/75 dark:bg-black/25 text-stone-700 dark:text-stone-200 border border-black/8 dark:border-white/10'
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

        {/* Quick Inline Add Item (for checklist/bullet cards that aren't archived) */}
        {!note.archived && note.listType !== 'text' && (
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
              className="flex-1 bg-transparent hover:bg-black/4 dark:hover:bg-white/5 focus:bg-white/80 dark:focus:bg-stone-900/60 rounded-xl px-2.5 py-2 text-sm text-stone-800 dark:text-stone-100 placeholder:text-stone-500/80 dark:placeholder:text-stone-400/75 focus:outline-none focus:ring-1 focus:ring-stone-300 dark:focus:ring-stone-600 transition-colors min-w-0 text-devanagari"
            />
            {inlineText.trim() && (
              <button
                type="button"
                onClick={handleInlineAdd}
                aria-label={t.addPoint}
                className="w-8 h-8 rounded-xl bg-stone-900 dark:bg-amber-400 text-white dark:text-stone-900 flex items-center justify-center hover:bg-stone-700 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Card Action Bar */}
      <div
        className={`relative px-3 py-2 border-t ${theme.divider} flex items-center justify-between gap-1`}
      >
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onEdit(note)}
            title={t.edit}
            aria-label={t.edit}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-stone-600 dark:text-stone-300 hover:bg-black/8 dark:hover:bg-white/10 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <Pencil className="w-4 h-4" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowColors((prev) => !prev)}
              title={t.changeColor}
              aria-label={t.changeColor}
              aria-expanded={showColors}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-stone-600 dark:text-stone-300 hover:bg-black/8 dark:hover:bg-white/10 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <Palette className="w-4 h-4" />
            </button>

            {showColors && (
              <div
                className="absolute bottom-11 left-0 z-20 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-600 shadow-lg rounded-2xl p-2 flex items-center gap-1.5 animate-fade-up"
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
                    } ${note.color === c.id ? 'ring-2 ring-stone-800 dark:ring-amber-300 ring-offset-1 dark:ring-offset-stone-800' : ''}`}
                  >
                    {note.color === c.id && <Check className="w-3.5 h-3.5 text-stone-800 dark:text-white" strokeWidth={3} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onToggleArchive(note.id)}
            title={note.archived ? t.unarchive : t.archive}
            aria-label={note.archived ? t.unarchive : t.archive}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-stone-600 dark:text-stone-300 hover:bg-black/8 dark:hover:bg-white/10 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            {note.archived ? (
              <ArchiveRestore className="w-4 h-4" />
            ) : (
              <Archive className="w-4 h-4" />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => onDelete(note.id)}
          title={t.delete}
          aria-label={t.delete}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-stone-500 dark:text-stone-400 hover:bg-red-100 dark:hover:bg-red-500/20 hover:text-red-700 dark:hover:text-red-300 transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </article>
  );
}
