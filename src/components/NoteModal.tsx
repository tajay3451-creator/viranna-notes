import { useState } from 'react';
import {
  Calendar,
  Check,
  CheckSquare,
  List,
  Mic,
  MicOff,
  Pin,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORY_LIST, type CardColor, type Language, type ListType, type NoteCard, type NoteCategory, type NoteItem } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { CARD_COLORS, getColorTheme } from '../utils/colors';
import { createId } from '../utils/dateUtils';
import { CategoryIcon } from './CategoryBadge';

interface NoteModalProps {
  note: NoteCard;
  language: Language;
  onSave: (updated: NoteCard) => void;
  onDelete: (noteId: string) => void;
  onClose: () => void;
  isListening: boolean;
  activeVoiceKey: string | null;
  onStartVoice: (key: string, onText: (text: string) => void) => void;
}

export function NoteModal({
  note,
  language,
  onSave,
  onDelete,
  onClose,
  isListening,
  activeVoiceKey,
  onStartVoice,
}: NoteModalProps) {
  const t = TRANSLATIONS[language];
  const [title, setTitle] = useState(note.title);
  const [date, setDate] = useState(note.date);
  const [category, setCategory] = useState<NoteCategory>(note.category);
  const [color, setColor] = useState<CardColor>(note.color);
  const [listType, setListType] = useState<ListType>(note.listType);
  const [pinned, setPinned] = useState(note.pinned);
  const [items, setItems] = useState<NoteItem[]>(note.items);
  const [newPoint, setNewPoint] = useState('');
  const [newAmount, setNewAmount] = useState('');

  const theme = getColorTheme(color);
  const isNewPointVoice = isListening && activeVoiceKey === 'modal_new_point';
  const isTitleVoice = isListening && activeVoiceKey === 'modal_title';

  const handleAddItem = () => {
    const cleaned = newPoint.trim();
    if (!cleaned) return;
    setItems((prev) => [
      ...prev,
      {
        id: createId('item'),
        text: cleaned,
        done: false,
        amount: newAmount.trim() || undefined,
      },
    ]);
    setNewPoint('');
    setNewAmount('');
  };

  const handleSave = () => {
    const finalItems = [...items];
    if (newPoint.trim()) {
      finalItems.push({
        id: createId('item'),
        text: newPoint.trim(),
        done: false,
        amount: newAmount.trim() || undefined,
      });
    }

    onSave({
      ...note,
      title: title.trim() || t.categories[category],
      date,
      category,
      color,
      listType,
      pinned,
      items: finalItems,
      updatedAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={t.edit}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleSave();
      }}
    >
      <div
        className={`w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl border shadow-2xl overflow-hidden animate-fade-up ${theme.bg} ${theme.border}`}
      >
        {/* Modal Header */}
        <div className="px-5 pt-4 pb-3 flex items-center gap-2 border-b border-black/8">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t.titlePlaceholder}
            className="flex-1 bg-transparent text-xl font-bold text-stone-900 placeholder:text-stone-500/70 focus:outline-none text-devanagari min-w-0"
          />
          <button
            type="button"
            onClick={() =>
              onStartVoice('modal_title', (spoken) =>
                setTitle((prev) => (prev ? `${prev} ${spoken}` : spoken))
              )
            }
            aria-label={t.speak}
            className={`w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer shrink-0 ${
              isTitleVoice ? 'bg-red-600 text-white animate-mic-ring' : 'text-stone-600 hover:bg-black/8'
            }`}
          >
            {isTitleVoice ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setPinned((p) => !p)}
            aria-label={pinned ? t.unpin : t.pin}
            aria-pressed={pinned}
            className={`w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer shrink-0 ${
              pinned ? 'bg-stone-900 text-amber-300' : 'text-stone-600 hover:bg-black/8'
            }`}
          >
            <Pin className={`w-4 h-4 ${pinned ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-stone-600 hover:bg-black/8 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* Meta Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex bg-black/5 rounded-xl p-0.5">
              <button
                type="button"
                onClick={() => setListType('checklist')}
                className={`flex items-center gap-1.5 px-3 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                  listType === 'checklist' ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-600'
                }`}
              >
                <CheckSquare className="w-3.5 h-3.5" />
                {t.checklistMode}
              </button>
              <button
                type="button"
                onClick={() => setListType('bullet')}
                className={`flex items-center gap-1.5 px-3 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                  listType === 'bullet' ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-600'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                {t.bulletMode}
              </button>
            </div>

            <label className="flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl bg-white/80 border border-black/10 text-xs font-semibold text-stone-700">
              <Calendar className="w-3.5 h-3.5 text-stone-500" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-transparent focus:outline-none text-xs font-semibold"
              />
            </label>

            <div className="flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl bg-white/80 border border-black/10">
              <CategoryIcon category={category} className="w-3.5 h-3.5 text-stone-600" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as NoteCategory)}
                className="bg-transparent text-xs font-semibold text-stone-700 focus:outline-none cursor-pointer"
              >
                {CATEGORY_LIST.map((cat) => (
                  <option key={cat} value={cat}>
                    {t.categories[cat]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Existing Items */}
          <ul className="space-y-2">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center gap-2 bg-white/75 rounded-2xl p-2.5 border border-black/8"
              >
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  {listType === 'checklist' ? (
                    <button
                      type="button"
                      onClick={() =>
                        setItems((prev) =>
                          prev.map((p) => (p.id === item.id ? { ...p, done: !p.done } : p))
                        )
                      }
                      aria-label={item.done ? t.done : t.pending}
                      className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 cursor-pointer ${
                        item.done
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-white border-stone-400'
                      }`}
                    >
                      {item.done && <Check className="w-4 h-4" strokeWidth={3} />}
                    </button>
                  ) : (
                    <span className="w-2.5 h-2.5 rounded-full bg-stone-700 shrink-0 ml-1" />
                  )}
                  <input
                    type="text"
                    value={item.text}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((p) => (p.id === item.id ? { ...p, text: e.target.value } : p))
                      )
                    }
                    className={`flex-1 bg-transparent text-base focus:outline-none min-w-0 text-devanagari ${
                      item.done ? 'line-through text-stone-400' : 'text-stone-900'
                    }`}
                  />
                </div>
                <div className="flex items-center gap-2 pl-8 sm:pl-0">
                  <input
                    type="text"
                    value={item.amount ?? ''}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((p) =>
                          p.id === item.id ? { ...p, amount: e.target.value || undefined } : p
                        )
                      )
                    }
                    placeholder={t.amountPlaceholder}
                    className="w-28 bg-stone-50 border border-stone-200 rounded-xl px-2.5 py-1.5 text-sm text-stone-700 placeholder:text-stone-400 focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    onClick={() => setItems((prev) => prev.filter((p) => p.id !== item.id))}
                    aria-label={t.delete}
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-stone-400 hover:bg-red-100 hover:text-red-600 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {/* Add New Point */}
          <div className="bg-white/90 rounded-2xl p-2.5 border border-black/10 flex flex-col sm:flex-row gap-2">
            <div className="flex items-center gap-2 flex-1">
              <input
                type="text"
                value={newPoint}
                onChange={(e) => setNewPoint(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddItem();
                  }
                }}
                placeholder={t.pointPlaceholder}
                className="flex-1 bg-transparent px-2 py-2 text-base text-stone-900 placeholder:text-stone-400 focus:outline-none text-devanagari"
              />
              <button
                type="button"
                onClick={() =>
                  onStartVoice('modal_new_point', (spoken) =>
                    setNewPoint((prev) => (prev ? `${prev} ${spoken}` : spoken))
                  )
                }
                aria-label={t.speak}
                className={`w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer shrink-0 ${
                  isNewPointVoice
                    ? 'bg-red-600 text-white animate-mic-ring'
                    : 'bg-stone-900 text-white hover:bg-stone-800'
                }`}
              >
                {isNewPointVoice ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddItem();
                  }
                }}
                placeholder={t.amountPlaceholder}
                className="w-28 bg-stone-50 border border-stone-200 rounded-xl px-2.5 py-2 text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-amber-400"
              />
              <button
                type="button"
                onClick={handleAddItem}
                className="flex items-center gap-1 px-3.5 min-h-[40px] rounded-xl bg-amber-400 hover:bg-amber-500 text-stone-900 font-semibold text-sm cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" strokeWidth={2.5} />
                <span>{t.addPoint}</span>
              </button>
            </div>
          </div>

          {/* Color Palette */}
          <div className="flex items-center gap-2 pt-1">
            <span className="text-xs font-semibold text-stone-600 mr-1">{t.colorLabel}:</span>
            {CARD_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setColor(c.id)}
                aria-label={c.id}
                className={`w-8 h-8 rounded-full border-2 flex items-center justify-center cursor-pointer transition-transform hover:scale-110 ${
                  c.swatch
                } ${color === c.id ? 'ring-2 ring-stone-800 ring-offset-1 scale-105' : ''}`}
              >
                {color === c.id && <Check className="w-4 h-4 text-stone-800" strokeWidth={3} />}
              </button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-black/10 flex items-center justify-between gap-2 bg-black/3">
          <button
            type="button"
            onClick={() => {
              onDelete(note.id);
              onClose();
            }}
            className="flex items-center gap-1.5 px-3.5 min-h-[42px] rounded-xl text-sm font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.delete}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 min-h-[42px] rounded-xl text-sm font-semibold text-stone-700 hover:bg-black/8 cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              id="modal-save-btn"
              type="button"
              onClick={handleSave}
              className="flex items-center gap-2 px-6 min-h-[44px] rounded-2xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-semibold shadow-sm cursor-pointer"
            >
              <Check className="w-4 h-4" strokeWidth={2.5} />
              <span>{t.save}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
