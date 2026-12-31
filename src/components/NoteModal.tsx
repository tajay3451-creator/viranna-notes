import { useEffect, useRef, useState } from 'react';
import {
  AlignLeft,
  Brush,
  Calendar,
  Check,
  CheckCircle2,
  CheckSquare,
  ImagePlus,
  List,
  Mic,
  MicOff,
  Pin,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  CATEGORY_LIST,
  type CardColor,
  type Language,
  type ListType,
  type NoteCard,
  type NoteCategory,
  type NoteImage,
  type NoteItem,
} from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { CARD_COLORS, getColorTheme } from '../utils/colors';
import { createId } from '../utils/dateUtils';
import { compressImageFile } from '../utils/imageUtils';
import { CategoryIcon } from './CategoryBadge';

interface NoteModalProps {
  note: NoteCard;
  language: Language;
  onAutoSave: (updated: NoteCard) => void;
  onDelete: (noteId: string) => void;
  onClose: () => void;
  onOpenDrawing: (onSave: (img: NoteImage) => void) => void;
  onPreviewImage: (img: NoteImage) => void;
  onNotifyError: (msg: string) => void;
  isListening: boolean;
  activeVoiceKey: string | null;
  onStartVoice: (key: string, onText: (text: string) => void) => void;
}

const LABELS: Record<
  Language,
  { textMode: string; bodyPlaceholder: string; addPhoto: string; draw: string; autoSaved: string; imageError: string }
> = {
  mr: {
    textMode: 'टेक्स्ट',
    bodyPlaceholder: 'येथे हवा तो टेक्स्ट लिहा...',
    addPhoto: 'फोटो',
    draw: 'ड्रॉइंग',
    autoSaved: 'आपोआप जतन झाले',
    imageError: 'फोटो जोडता आला नाही.',
  },
  hi: {
    textMode: 'टेक्स्ट',
    bodyPlaceholder: 'यहाँ अपना टेक्स्ट लिखें...',
    addPhoto: 'फ़ोटो',
    draw: 'ड्रॉइंग',
    autoSaved: 'अपने आप सहेजा गया',
    imageError: 'फ़ोटो जोड़ा नहीं जा सका।',
  },
  en: {
    textMode: 'Text',
    bodyPlaceholder: 'Write your freeform note here...',
    addPhoto: 'Photo',
    draw: 'Draw',
    autoSaved: 'Auto-saved',
    imageError: 'Could not add image.',
  },
};

export function NoteModal({
  note,
  language,
  onAutoSave,
  onDelete,
  onClose,
  onOpenDrawing,
  onPreviewImage,
  onNotifyError,
  isListening,
  activeVoiceKey,
  onStartVoice,
}: NoteModalProps) {
  const t = TRANSLATIONS[language];
  const l = LABELS[language];

  const [title, setTitle] = useState(note.title);
  const [bodyText, setBodyText] = useState(note.bodyText ?? '');
  const [date, setDate] = useState(note.date);
  const [category, setCategory] = useState<NoteCategory>(note.category);
  const [color, setColor] = useState<CardColor>(note.color);
  const [listType, setListType] = useState<ListType>(note.listType);
  const [pinned, setPinned] = useState(note.pinned);
  const [items, setItems] = useState<NoteItem[]>(note.items);
  const [images, setImages] = useState<NoteImage[]>(note.images ?? []);
  const [newPoint, setNewPoint] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [savedAt, setSavedAt] = useState<number>(0);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const isFirstRenderRef = useRef(true);

  const theme = getColorTheme(color);
  const isNewPointVoice = isListening && activeVoiceKey === 'modal_new_point';
  const isTitleVoice = isListening && activeVoiceKey === 'modal_title';
  const isBodyVoice = isListening && activeVoiceKey === 'modal_body';

  const buildUpdated = (overrides?: Partial<NoteCard>): NoteCard => ({
    ...note,
    title: (overrides?.title ?? title).trim() || t.categories[overrides?.category ?? category],
    bodyText: (overrides?.bodyText ?? bodyText).trim() || undefined,
    date: overrides?.date ?? date,
    category: overrides?.category ?? category,
    color: overrides?.color ?? color,
    listType: overrides?.listType ?? listType,
    pinned: overrides?.pinned ?? pinned,
    items: overrides?.items ?? items,
    images: (overrides?.images ?? images).length > 0 ? overrides?.images ?? images : undefined,
    updatedAt: new Date().toISOString(),
  });

  // TRUE automatic auto-save (debounced 320ms) on every edit!
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      onAutoSave(buildUpdated());
      setSavedAt(Date.now());
    }, 320);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, bodyText, date, category, color, listType, pinned, items, images]);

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

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;
    try {
      const compressed = await Promise.all(files.slice(0, 4).map(compressImageFile));
      setImages((prev) => [...prev, ...compressed]);
    } catch {
      onNotifyError(l.imageError);
    }
  };

  const handleFlushAndClose = () => {
    const finalItems = [...items];
    if (newPoint.trim()) {
      finalItems.push({
        id: createId('item'),
        text: newPoint.trim(),
        done: false,
        amount: newAmount.trim() || undefined,
      });
    }
    onAutoSave(buildUpdated({ items: finalItems }));
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={t.edit}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleFlushAndClose();
      }}
    >
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleImagePick}
      />

      <div
        className={`w-full max-w-2xl max-h-[92vh] flex flex-col rounded-3xl border shadow-2xl overflow-hidden animate-fade-up ${theme.bg} ${theme.border}`}
      >
        {/* Header */}
        <div className="px-5 pt-4 pb-3 flex items-center gap-2 border-b border-black/8 dark:border-white/10">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t.titlePlaceholder}
            className="flex-1 bg-transparent text-xl font-bold text-stone-900 dark:text-stone-50 placeholder:text-stone-500/70 focus:outline-none text-devanagari min-w-0"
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
              isTitleVoice
                ? 'bg-red-600 text-white animate-mic-ring'
                : 'text-stone-600 dark:text-stone-300 hover:bg-black/8 dark:hover:bg-white/10'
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
              pinned
                ? 'bg-stone-900 dark:bg-amber-400 text-amber-300 dark:text-stone-900'
                : 'text-stone-600 dark:text-stone-300 hover:bg-black/8 dark:hover:bg-white/10'
            }`}
          >
            <Pin className={`w-4 h-4 ${pinned ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleFlushAndClose}
            aria-label={t.close}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-stone-600 dark:text-stone-300 hover:bg-black/8 dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {/* Mode + Media + Date + Category */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex bg-black/6 dark:bg-white/10 rounded-xl p-0.5">
              <button
                type="button"
                onClick={() => setListType('checklist')}
                className={`flex items-center gap-1 px-2.5 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                  listType === 'checklist'
                    ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-2xs'
                    : 'text-stone-600 dark:text-stone-300'
                }`}
              >
                <CheckSquare className="w-3.5 h-3.5" />
                {t.checklistMode}
              </button>
              <button
                type="button"
                onClick={() => setListType('bullet')}
                className={`flex items-center gap-1 px-2.5 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                  listType === 'bullet'
                    ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-2xs'
                    : 'text-stone-600 dark:text-stone-300'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                {t.bulletMode}
              </button>
              <button
                type="button"
                onClick={() => setListType('text')}
                className={`flex items-center gap-1 px-2.5 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                  listType === 'text'
                    ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-2xs'
                    : 'text-stone-600 dark:text-stone-300'
                }`}
              >
                <AlignLeft className="w-3.5 h-3.5" />
                {l.textMode}
              </button>
            </div>

            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl bg-white/80 dark:bg-stone-800/80 border border-black/10 dark:border-white/10 text-xs font-semibold text-stone-700 dark:text-stone-200 cursor-pointer"
            >
              <ImagePlus className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {l.addPhoto}
            </button>

            <button
              type="button"
              onClick={() =>
                onOpenDrawing((drawingImg) => setImages((prev) => [...prev, drawingImg]))
              }
              className="flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl bg-white/80 dark:bg-stone-800/80 border border-black/10 dark:border-white/10 text-xs font-semibold text-stone-700 dark:text-stone-200 cursor-pointer"
            >
              <Brush className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              {l.draw}
            </button>

            <label className="flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl bg-white/80 dark:bg-stone-800/80 border border-black/10 dark:border-white/10 text-xs font-semibold text-stone-700 dark:text-stone-200">
              <Calendar className="w-3.5 h-3.5 text-stone-500 dark:text-stone-400" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-transparent focus:outline-none text-xs font-semibold"
              />
            </label>

            <div className="flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl bg-white/80 dark:bg-stone-800/80 border border-black/10 dark:border-white/10">
              <CategoryIcon category={category} className="w-3.5 h-3.5 text-stone-600 dark:text-stone-300" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as NoteCategory)}
                className="bg-transparent text-xs font-semibold text-stone-700 dark:text-stone-200 focus:outline-none cursor-pointer"
              >
                {CATEGORY_LIST.map((cat) => (
                  <option key={cat} value={cat} className="bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100">
                    {t.categories[cat]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Attached Images & Drawings */}
          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {images.map((img) => (
                <div
                  key={img.id}
                  className="relative rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 bg-white aspect-[4/3]"
                >
                  <button
                    type="button"
                    onClick={() => onPreviewImage(img)}
                    className="w-full h-full cursor-pointer"
                  >
                    <img
                      src={img.dataUrl}
                      alt={img.kind === 'drawing' ? l.draw : l.addPhoto}
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((p) => p.id !== img.id))}
                    aria-label={t.delete}
                    className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-stone-900/75 text-white flex items-center justify-center hover:bg-red-600 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Freeform Text Note Box (shown in text mode or when bodyText already exists) */}
          {(listType === 'text' || bodyText.trim().length > 0) && (
            <div className="bg-white/85 dark:bg-stone-900/60 rounded-2xl p-3 border border-black/10 dark:border-white/10 space-y-2">
              <textarea
                rows={listType === 'text' ? 6 : 3}
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                placeholder={l.bodyPlaceholder}
                className="w-full bg-transparent text-base text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none resize-y text-devanagari"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    onStartVoice('modal_body', (spoken) =>
                      setBodyText((prev) => (prev ? `${prev} ${spoken}` : spoken))
                    )
                  }
                  className={`flex items-center gap-1.5 px-3 min-h-[36px] rounded-xl font-semibold text-xs cursor-pointer ${
                    isBodyVoice
                      ? 'bg-red-600 text-white animate-mic-ring'
                      : 'bg-stone-900 dark:bg-amber-400 text-white dark:text-stone-900'
                  }`}
                >
                  {isBodyVoice ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>{isBodyVoice ? t.stopListening : t.speak}</span>
                </button>
              </div>
            </div>
          )}

          {/* Existing Items (shown in checklist/bullet mode or if items exist) */}
          {(listType !== 'text' || items.length > 0) && (
            <>
              <ul className="space-y-2">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-2 bg-white/75 dark:bg-stone-900/50 rounded-2xl p-2.5 border border-black/8 dark:border-white/10"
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
                              : 'bg-white dark:bg-stone-800 border-stone-400 dark:border-stone-500'
                          }`}
                        >
                          {item.done && <Check className="w-4 h-4" strokeWidth={3} />}
                        </button>
                      ) : (
                        <span className="w-2.5 h-2.5 rounded-full bg-stone-700 dark:bg-stone-300 shrink-0 ml-1" />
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
                          item.done
                            ? 'line-through text-stone-400 dark:text-stone-500'
                            : 'text-stone-900 dark:text-stone-100'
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
                        className="w-28 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl px-2.5 py-1.5 text-sm text-stone-700 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:border-amber-400"
                      />
                      <button
                        type="button"
                        onClick={() => setItems((prev) => prev.filter((p) => p.id !== item.id))}
                        aria-label={t.delete}
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-stone-400 hover:bg-red-100 dark:hover:bg-red-500/20 hover:text-red-600 dark:hover:text-red-300 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="bg-white/90 dark:bg-stone-900/60 rounded-2xl p-2.5 border border-black/10 dark:border-white/10 space-y-2">
                <div className="flex items-center gap-2">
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
                    className="flex-1 min-w-0 bg-transparent px-2 py-2 text-base text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none text-devanagari"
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
                        : 'bg-stone-900 dark:bg-amber-400 text-white dark:text-stone-900'
                    }`}
                  >
                    {isNewPointVoice ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>
                </div>
                <div className="flex items-center gap-2 pt-1 border-t border-black/6 dark:border-white/10">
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
                    className="flex-1 min-w-0 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl px-2.5 py-2 text-sm text-stone-800 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="flex items-center gap-1.5 px-4 min-h-[40px] rounded-xl bg-amber-400 hover:bg-amber-500 text-stone-900 font-semibold text-sm cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" strokeWidth={2.5} />
                    <span>{t.addPoint}</span>
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Color Palette */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-semibold text-stone-600 dark:text-stone-300 mr-1">
              {t.colorLabel}:
            </span>
            {CARD_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setColor(c.id)}
                aria-label={c.id}
                className={`w-8 h-8 rounded-full border-2 flex items-center justify-center cursor-pointer transition-transform hover:scale-110 ${
                  c.swatch
                } ${color === c.id ? 'ring-2 ring-stone-800 dark:ring-amber-300 ring-offset-1 dark:ring-offset-stone-900 scale-105' : ''}`}
              >
                {color === c.id && <Check className="w-4 h-4 text-stone-800 dark:text-white" strokeWidth={3} />}
              </button>
            ))}
          </div>
        </div>

        {/* Footer with Auto-save indicator */}
        <div className="px-5 py-3 border-t border-black/10 dark:border-white/10 flex items-center justify-between gap-2 bg-black/3 dark:bg-black/20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onDelete(note.id);
                onClose();
              }}
              className="flex items-center gap-1.5 px-3 min-h-[40px] rounded-xl text-sm font-semibold text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>{t.delete}</span>
            </button>
            <span
              key={savedAt}
              className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {l.autoSaved}
            </span>
          </div>

          <button
            id="modal-save-btn"
            type="button"
            onClick={handleFlushAndClose}
            className="flex items-center gap-2 px-6 min-h-[42px] rounded-2xl bg-stone-900 dark:bg-amber-400 hover:bg-stone-800 dark:hover:bg-amber-300 text-white dark:text-stone-900 text-sm font-bold shadow-sm cursor-pointer"
          >
            <Check className="w-4 h-4" strokeWidth={2.5} />
            <span>{t.close}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
