import { useRef, useState } from 'react';
import {
  Calendar,
  Check,
  CheckSquare,
  List,
  Mic,
  MicOff,
  Plus,
  X,
} from 'lucide-react';
import { CATEGORY_LIST, type CardColor, type Language, type ListType, type NoteCard, type NoteCategory, type NoteItem } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { CARD_COLORS, getColorTheme } from '../utils/colors';
import { createId, getTodayISO } from '../utils/dateUtils';
import { CategoryIcon } from './CategoryBadge';

interface QuickAddBarProps {
  language: Language;
  onAddNote: (note: NoteCard) => void;
  isListening: boolean;
  activeVoiceKey: string | null;
  onStartVoice: (key: string, onText: (text: string) => void) => void;
  onStopVoice: () => void;
}

export function QuickAddBar({
  language,
  onAddNote,
  isListening,
  activeVoiceKey,
  onStartVoice,
  onStopVoice,
}: QuickAddBarProps) {
  const t = TRANSLATIONS[language];
  const [expanded, setExpanded] = useState(false);
  const [title, setTitle] = useState('');
  const [pointText, setPointText] = useState('');
  const [amountText, setAmountText] = useState('');
  const [items, setItems] = useState<NoteItem[]>([]);
  const [listType, setListType] = useState<ListType>('checklist');
  const [color, setColor] = useState<CardColor>('yellow');
  const [category, setCategory] = useState<NoteCategory>('market');
  const [date, setDate] = useState<string>(getTodayISO());
  const pointInputRef = useRef<HTMLInputElement>(null);

  const theme = getColorTheme(color);
  const isTitleVoice = isListening && activeVoiceKey === 'quick_title';
  const isPointVoice = isListening && activeVoiceKey === 'quick_point';

  const resetForm = () => {
    setTitle('');
    setPointText('');
    setAmountText('');
    setItems([]);
    setListType('checklist');
    setColor('yellow');
    setCategory('market');
    setDate(getTodayISO());
    setExpanded(false);
    if (isListening) onStopVoice();
  };

  const addDraftPoint = () => {
    const cleaned = pointText.trim();
    if (!cleaned) return;
    setItems((prev) => [
      ...prev,
      {
        id: createId('item'),
        text: cleaned,
        done: false,
        amount: amountText.trim() || undefined,
      },
    ]);
    setPointText('');
    setAmountText('');
    pointInputRef.current?.focus();
  };

  const handleSave = () => {
    const finalItems: NoteItem[] = [...items];
    const pendingText = pointText.trim();
    if (pendingText) {
      finalItems.push({
        id: createId('item'),
        text: pendingText,
        done: false,
        amount: amountText.trim() || undefined,
      });
    }

    const finalTitle = title.trim();
    if (!finalTitle && finalItems.length === 0) {
      resetForm();
      return;
    }

    const now = new Date().toISOString();
    const newCard: NoteCard = {
      id: createId('note'),
      title: finalTitle || t.categories[category],
      date: date || getTodayISO(),
      category,
      color,
      listType,
      items:
        finalItems.length > 0
          ? finalItems
          : [{ id: createId('item'), text: finalTitle, done: false }],
      pinned: false,
      archived: false,
      createdAt: now,
      updatedAt: now,
    };

    onAddNote(newCard);
    resetForm();
  };

  const handleQuickVoiceFromCollapsed = () => {
    setExpanded(true);
    onStartVoice('quick_point', (spoken) => {
      setPointText((prev) => (prev ? `${prev} ${spoken}` : spoken));
    });
  };

  return (
    <section className="max-w-2xl mx-auto w-full" aria-label={t.quickAddPlaceholder}>
      <div
        className={`rounded-3xl border transition-all duration-200 ${theme.bg} ${theme.border} ${
          expanded ? 'shadow-lg p-4 sm:p-5' : 'shadow-sm hover:shadow-md px-4 py-2.5'
        }`}
      >
        {!expanded ? (
          <div className="flex items-center gap-2.5">
            <button
              id="quick-add-expand-btn"
              type="button"
              onClick={() => {
                setExpanded(true);
                setTimeout(() => pointInputRef.current?.focus(), 60);
              }}
              className="flex-1 flex items-center gap-3 text-left min-h-[48px] text-stone-500 hover:text-stone-800 text-base font-medium cursor-pointer"
            >
              <span className="w-9 h-9 rounded-xl bg-amber-400/90 text-stone-900 flex items-center justify-center shrink-0">
                <Plus className="w-5 h-5" strokeWidth={2.5} />
              </span>
              <span className="truncate text-devanagari">{t.quickAddPlaceholder}</span>
            </button>

            <button
              id="quick-add-checklist-shortcut"
              type="button"
              onClick={() => {
                setListType('checklist');
                setExpanded(true);
                setTimeout(() => pointInputRef.current?.focus(), 60);
              }}
              title={t.checklistMode}
              aria-label={t.checklistMode}
              className="w-11 h-11 rounded-2xl flex items-center justify-center text-stone-600 hover:bg-black/5 transition-colors cursor-pointer shrink-0"
            >
              <CheckSquare className="w-5 h-5" />
            </button>

            <button
              id="quick-add-mic-shortcut"
              type="button"
              onClick={handleQuickVoiceFromCollapsed}
              title={t.speak}
              aria-label={t.speak}
              className="w-12 h-12 rounded-2xl bg-stone-900 text-white hover:bg-stone-800 flex items-center justify-center shadow-sm transition-transform active:scale-95 cursor-pointer shrink-0"
            >
              <Mic className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <div className="space-y-4 animate-fade-in">
            {/* Title row */}
            <div className="flex items-center gap-2">
              <input
                id="quick-add-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t.titlePlaceholder}
                className="flex-1 bg-transparent text-lg font-bold text-stone-900 placeholder:text-stone-500/75 focus:outline-none py-1.5 text-devanagari"
              />
              <button
                type="button"
                onClick={() =>
                  onStartVoice('quick_title', (spoken) =>
                    setTitle((prev) => (prev ? `${prev} ${spoken}` : spoken))
                  )
                }
                aria-label={isTitleVoice ? t.stopListening : t.speak}
                title={isTitleVoice ? t.stopListening : t.voiceHint}
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                  isTitleVoice
                    ? 'bg-red-600 text-white animate-mic-ring'
                    : 'bg-black/5 text-stone-700 hover:bg-black/10'
                }`}
              >
                {isTitleVoice ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            </div>

            {/* Existing draft items */}
            {items.length > 0 && (
              <ul className="space-y-1.5">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center gap-2.5 bg-white/70 rounded-xl px-3 py-2 border border-black/5"
                  >
                    {listType === 'checklist' ? (
                      <button
                        type="button"
                        onClick={() =>
                          setItems((prev) =>
                            prev.map((p) => (p.id === item.id ? { ...p, done: !p.done } : p))
                          )
                        }
                        className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 cursor-pointer ${
                          item.done
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-stone-400 bg-white'
                        }`}
                        aria-label={item.done ? t.done : t.pending}
                      >
                        {item.done && <Check className="w-4 h-4" strokeWidth={3} />}
                      </button>
                    ) : (
                      <span className="w-2.5 h-2.5 rounded-full bg-stone-700 shrink-0 ml-1" />
                    )}
                    <span
                      className={`flex-1 text-base text-devanagari ${
                        item.done ? 'line-through text-stone-400' : 'text-stone-800'
                      }`}
                    >
                      {item.text}
                    </span>
                    {item.amount && (
                      <span className="px-2 py-0.5 rounded-lg bg-black/5 text-xs font-semibold text-stone-700 shrink-0">
                        {item.amount}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setItems((prev) => prev.filter((p) => p.id !== item.id))}
                      aria-label={t.delete}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {/* Point input + optional amount + Voice */}
            <div className="bg-white/85 rounded-2xl p-2.5 border border-black/10 space-y-2">
              <div className="flex items-center gap-2">
                <input
                  id="quick-add-point"
                  ref={pointInputRef}
                  type="text"
                  value={pointText}
                  onChange={(e) => setPointText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addDraftPoint();
                    }
                  }}
                  placeholder={t.pointPlaceholder}
                  className="flex-1 min-w-0 bg-transparent px-2 py-2 text-base text-stone-900 placeholder:text-stone-400 focus:outline-none text-devanagari"
                />
                <button
                  id="quick-add-voice-btn"
                  type="button"
                  onClick={() =>
                    onStartVoice('quick_point', (spoken) =>
                      setPointText((prev) => (prev ? `${prev} ${spoken}` : spoken))
                    )
                  }
                  aria-label={isPointVoice ? t.stopListening : t.speak}
                  title={isPointVoice ? t.stopListening : t.voiceHint}
                  className={`flex items-center gap-1.5 px-3.5 min-h-[42px] rounded-xl font-semibold text-sm transition-all cursor-pointer shrink-0 ${
                    isPointVoice
                      ? 'bg-red-600 text-white animate-mic-ring'
                      : 'bg-stone-900 text-white hover:bg-stone-800'
                  }`}
                >
                  {isPointVoice ? (
                    <>
                      <MicOff className="w-4 h-4" />
                      <span className="hidden sm:inline">{t.stopListening}</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" />
                      <span className="hidden sm:inline">{t.speak}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-2 pt-1 border-t border-black/6">
                <input
                  id="quick-add-amount"
                  type="text"
                  value={amountText}
                  onChange={(e) => setAmountText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addDraftPoint();
                    }
                  }}
                  placeholder={t.amountPlaceholder}
                  className="flex-1 min-w-0 bg-stone-50 rounded-xl px-3 py-2 text-sm text-stone-800 placeholder:text-stone-400 border border-stone-200 focus:outline-none focus:border-amber-400"
                />
                <button
                  id="quick-add-point-btn"
                  type="button"
                  onClick={addDraftPoint}
                  className="flex items-center gap-1.5 px-4 min-h-[42px] rounded-xl bg-amber-400 hover:bg-amber-500 text-stone-900 font-semibold text-sm cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" strokeWidth={2.5} />
                  <span>{t.addPoint}</span>
                </button>
              </div>
            </div>

            {isPointVoice || isTitleVoice ? (
              <p className="text-sm font-semibold text-red-600 flex items-center gap-2 px-1">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
                {t.listening} ({t.speechLang})
              </p>
            ) : null}

            {/* Options row: List type, Date, Category, Colors */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                {/* Checklist / Bullet toggle */}
                <div className="inline-flex bg-black/5 rounded-xl p-0.5">
                  <button
                    type="button"
                    onClick={() => setListType('checklist')}
                    className={`flex items-center gap-1.5 px-2.5 min-h-[36px] rounded-lg text-xs font-semibold cursor-pointer ${
                      listType === 'checklist' ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-600'
                    }`}
                  >
                    <CheckSquare className="w-3.5 h-3.5" />
                    {t.checklistMode}
                  </button>
                  <button
                    type="button"
                    onClick={() => setListType('bullet')}
                    className={`flex items-center gap-1.5 px-2.5 min-h-[36px] rounded-lg text-xs font-semibold cursor-pointer ${
                      listType === 'bullet' ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-600'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    {t.bulletMode}
                  </button>
                </div>

                {/* Date picker */}
                <label className="flex items-center gap-1.5 px-2.5 min-h-[36px] rounded-xl bg-white/75 border border-black/10 text-xs font-semibold text-stone-700 cursor-pointer">
                  <Calendar className="w-3.5 h-3.5 text-stone-500" />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="bg-transparent focus:outline-none text-xs font-semibold"
                  />
                </label>

                {/* Category selector */}
                <div className="relative flex items-center bg-white/75 border border-black/10 rounded-xl px-2.5 min-h-[36px] gap-1.5">
                  <CategoryIcon category={category} className="w-3.5 h-3.5 text-stone-600" />
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as NoteCategory)}
                    aria-label={t.categoryLabel}
                    className="bg-transparent text-xs font-semibold text-stone-700 focus:outline-none cursor-pointer pr-1"
                  >
                    {CATEGORY_LIST.map((cat) => (
                      <option key={cat} value={cat}>
                        {t.categories[cat]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Color swatches */}
              <div className="flex items-center gap-1.5" role="group" aria-label={t.colorLabel}>
                {CARD_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColor(c.id)}
                    aria-label={c.id}
                    aria-pressed={color === c.id}
                    className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer flex items-center justify-center ${
                      c.swatch
                    } ${color === c.id ? 'scale-110 ring-2 ring-stone-700 ring-offset-1' : 'hover:scale-105'}`}
                  >
                    {color === c.id && <Check className="w-3.5 h-3.5 text-stone-800" strokeWidth={3} />}
                  </button>
                ))}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/10">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 min-h-[42px] rounded-xl text-sm font-semibold text-stone-600 hover:bg-black/5 cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                id="quick-add-save-btn"
                type="button"
                onClick={handleSave}
                className="flex items-center gap-2 px-6 min-h-[44px] rounded-2xl bg-stone-900 hover:bg-stone-800 text-white font-semibold text-sm shadow-sm cursor-pointer"
              >
                <Check className="w-4 h-4" strokeWidth={2.5} />
                <span>{t.save}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
