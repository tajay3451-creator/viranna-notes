import { useEffect, useRef, useState } from 'react';
import {
  AlignLeft,
  Brush,
  Calendar,
  Check,
  CheckSquare,
  ImagePlus,
  List,
  Mic,
  MicOff,
  Plus,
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
import { createId, getTodayISO } from '../utils/dateUtils';
import { compressImageFile } from '../utils/imageUtils';
import { CategoryIcon } from './CategoryBadge';

const DRAFT_KEY = 'viranna_notes_quick_draft_v1';

interface QuickAddBarProps {
  language: Language;
  onAddNote: (note: NoteCard) => void;
  onOpenDrawing: (onSave: (img: NoteImage) => void) => void;
  onPreviewImage: (img: NoteImage) => void;
  onNotifyError: (msg: string) => void;
  isListening: boolean;
  activeVoiceKey: string | null;
  onStartVoice: (key: string, onText: (text: string) => void) => void;
  onStopVoice: () => void;
}

const LABELS: Record<
  Language,
  { textMode: string; bodyPlaceholder: string; addPhoto: string; draw: string; autoDraftSaved: string; imageError: string }
> = {
  mr: {
    textMode: 'टेक्स्ट',
    bodyPlaceholder: 'तुम्हाला हवा तो टेक्स्ट येथे लिहा... (आपोआप सेव्ह होतो)',
    addPhoto: 'फोटो',
    draw: 'ड्रॉइंग',
    autoDraftSaved: 'मसुदा आपोआप जतन ✓',
    imageError: 'फोटो जोडता आला नाही.',
  },
  hi: {
    textMode: 'टेक्स्ट',
    bodyPlaceholder: 'अपना नोट यहाँ लिखें... (अपने आप सहेजा जाता है)',
    addPhoto: 'फ़ोटो',
    draw: 'ड्रॉइंग',
    autoDraftSaved: 'ड्राफ्ट अपने आप सेव ✓',
    imageError: 'फ़ोटो जोड़ा नहीं जा सका।',
  },
  en: {
    textMode: 'Text',
    bodyPlaceholder: 'Write anything you want here... (auto-saved)',
    addPhoto: 'Photo',
    draw: 'Draw',
    autoDraftSaved: 'Draft auto-saved ✓',
    imageError: 'Could not add image.',
  },
};

export function QuickAddBar({
  language,
  onAddNote,
  onOpenDrawing,
  onPreviewImage,
  onNotifyError,
  isListening,
  activeVoiceKey,
  onStartVoice,
  onStopVoice,
}: QuickAddBarProps) {
  const t = TRANSLATIONS[language];
  const l = LABELS[language];

  const [initialDraft] = useState<{
    title?: string;
    bodyText?: string;
    pointText?: string;
    items?: NoteItem[];
    images?: NoteImage[];
    listType?: ListType;
    color?: CardColor;
    category?: NoteCategory;
  }>(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [expanded, setExpanded] = useState(false);
  const [title, setTitle] = useState(initialDraft.title ?? '');
  const [bodyText, setBodyText] = useState(initialDraft.bodyText ?? '');
  const [pointText, setPointText] = useState(initialDraft.pointText ?? '');
  const [amountText, setAmountText] = useState('');
  const [items, setItems] = useState<NoteItem[]>(initialDraft.items ?? []);
  const [images, setImages] = useState<NoteImage[]>(initialDraft.images ?? []);
  const [listType, setListType] = useState<ListType>(initialDraft.listType ?? 'checklist');
  const [color, setColor] = useState<CardColor>(initialDraft.color ?? 'yellow');
  const [category, setCategory] = useState<NoteCategory>(initialDraft.category ?? 'market');
  const [date, setDate] = useState<string>(getTodayISO());
  const [draftSaved, setDraftSaved] = useState(false);

  const pointInputRef = useRef<HTMLInputElement>(null);
  const bodyTextareaRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const theme = getColorTheme(color);
  const isTitleVoice = isListening && activeVoiceKey === 'quick_title';
  const isPointVoice = isListening && activeVoiceKey === 'quick_point';
  const isBodyVoice = isListening && activeVoiceKey === 'quick_body';

  // Auto-save draft whenever typing so nothing is ever lost
  useEffect(() => {
    const hasContent = Boolean(
      title.trim() || bodyText.trim() || pointText.trim() || items.length > 0 || images.length > 0
    );
    const timer = window.setTimeout(() => {
      try {
        if (hasContent) {
          localStorage.setItem(
            DRAFT_KEY,
            JSON.stringify({ title, bodyText, pointText, items, images, listType, color, category })
          );
          setDraftSaved(true);
        } else {
          localStorage.removeItem(DRAFT_KEY);
          setDraftSaved(false);
        }
      } catch {
        // storage quota full
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [title, bodyText, pointText, items, images, listType, color, category]);

  const resetForm = () => {
    setTitle('');
    setBodyText('');
    setPointText('');
    setAmountText('');
    setItems([]);
    setImages([]);
    setListType('checklist');
    setColor('yellow');
    setCategory('market');
    setDate(getTodayISO());
    setExpanded(false);
    setDraftSaved(false);
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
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

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;
    try {
      const compressed = await Promise.all(files.slice(0, 4).map(compressImageFile));
      setImages((prev) => [...prev, ...compressed]);
      setExpanded(true);
    } catch {
      onNotifyError(l.imageError);
    }
  };

  const handleOpenDraw = () => {
    setExpanded(true);
    onOpenDrawing((drawingImg) => {
      setImages((prev) => [...prev, drawingImg]);
    });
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
    const finalBody = bodyText.trim();
    if (!finalTitle && !finalBody && finalItems.length === 0 && images.length === 0) {
      resetForm();
      return;
    }

    const now = new Date().toISOString();
    const newCard: NoteCard = {
      id: createId('note'),
      title: finalTitle || t.categories[category],
      bodyText: finalBody || undefined,
      date: date || getTodayISO(),
      category,
      color,
      listType: finalItems.length === 0 && finalBody ? 'text' : listType,
      items: finalItems,
      images: images.length > 0 ? images : undefined,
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
    onStartVoice(listType === 'text' ? 'quick_body' : 'quick_point', (spoken) => {
      if (listType === 'text') {
        setBodyText((prev) => (prev ? `${prev} ${spoken}` : spoken));
      } else {
        setPointText((prev) => (prev ? `${prev} ${spoken}` : spoken));
      }
    });
  };

  return (
    <section className="max-w-2xl mx-auto w-full" aria-label={t.quickAddPlaceholder}>
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleImagePick}
      />

      <div
        className={`rounded-3xl border transition-all duration-200 ${theme.bg} ${theme.border} ${
          expanded ? 'shadow-lg p-4 sm:p-5' : 'shadow-sm hover:shadow-md px-3.5 sm:px-4 py-2'
        }`}
      >
        {!expanded ? (
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              id="quick-add-expand-btn"
              type="button"
              onClick={() => {
                setExpanded(true);
                setTimeout(() => {
                  if (listType === 'text') bodyTextareaRef.current?.focus();
                  else pointInputRef.current?.focus();
                }, 60);
              }}
              className="flex-1 flex items-center gap-2.5 text-left min-h-[48px] text-stone-500 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white text-sm sm:text-base font-medium cursor-pointer min-w-0"
            >
              <span className="w-9 h-9 rounded-xl bg-amber-400 text-stone-900 flex items-center justify-center shrink-0">
                <Plus className="w-5 h-5" strokeWidth={2.5} />
              </span>
              <span className="truncate text-devanagari">{t.quickAddPlaceholder}</span>
            </button>

            <button
              id="quick-add-text-shortcut"
              type="button"
              onClick={() => {
                setListType('text');
                setExpanded(true);
                setTimeout(() => bodyTextareaRef.current?.focus(), 60);
              }}
              title={l.textMode}
              aria-label={l.textMode}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-stone-600 dark:text-stone-300 hover:bg-black/6 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <AlignLeft className="w-5 h-5" />
            </button>

            <button
              id="quick-add-photo-shortcut"
              type="button"
              onClick={() => imageInputRef.current?.click()}
              title={l.addPhoto}
              aria-label={l.addPhoto}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-stone-600 dark:text-stone-300 hover:bg-black/6 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <ImagePlus className="w-5 h-5" />
            </button>

            <button
              id="quick-add-draw-shortcut"
              type="button"
              onClick={handleOpenDraw}
              title={l.draw}
              aria-label={l.draw}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-stone-600 dark:text-stone-300 hover:bg-black/6 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <Brush className="w-5 h-5" />
            </button>

            <button
              id="quick-add-mic-shortcut"
              type="button"
              onClick={handleQuickVoiceFromCollapsed}
              title={t.speak}
              aria-label={t.speak}
              className="w-11 h-11 rounded-2xl bg-stone-900 dark:bg-amber-400 text-white dark:text-stone-900 hover:bg-stone-800 dark:hover:bg-amber-300 flex items-center justify-center shadow-sm transition-transform active:scale-95 cursor-pointer shrink-0"
            >
              <Mic className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <div className="space-y-3.5 animate-fade-in">
            {/* Title row */}
            <div className="flex items-center gap-2">
              <input
                id="quick-add-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t.titlePlaceholder}
                className="flex-1 bg-transparent text-lg font-bold text-stone-900 dark:text-stone-50 placeholder:text-stone-500/75 dark:placeholder:text-stone-400/75 focus:outline-none py-1 text-devanagari"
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
                    : 'bg-black/6 dark:bg-white/10 text-stone-700 dark:text-stone-200 hover:bg-black/10 dark:hover:bg-white/15'
                }`}
              >
                {isTitleVoice ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            </div>

            {/* Attached Images / Drawings preview */}
            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {images.map((img) => (
                  <div
                    key={img.id}
                    className="relative group rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 bg-white aspect-[4/3]"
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

            {/* Mode Content: Text Note vs Checklist/Bullets */}
            {listType === 'text' ? (
              <div className="bg-white/85 dark:bg-stone-900/60 rounded-2xl p-3 border border-black/10 dark:border-white/10 space-y-2">
                <textarea
                  id="quick-add-body"
                  ref={bodyTextareaRef}
                  rows={4}
                  value={bodyText}
                  onChange={(e) => setBodyText(e.target.value)}
                  placeholder={l.bodyPlaceholder}
                  className="w-full bg-transparent text-base text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none resize-y min-h-[100px] text-devanagari"
                />
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-black/6 dark:border-white/10">
                  <span className="text-xs text-stone-500 dark:text-stone-400">
                    {draftSaved ? l.autoDraftSaved : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onStartVoice('quick_body', (spoken) =>
                        setBodyText((prev) => (prev ? `${prev} ${spoken}` : spoken))
                      )
                    }
                    className={`flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-xl font-semibold text-sm cursor-pointer ${
                      isBodyVoice
                        ? 'bg-red-600 text-white animate-mic-ring'
                        : 'bg-stone-900 dark:bg-amber-400 text-white dark:text-stone-900'
                    }`}
                  >
                    {isBodyVoice ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    <span>{isBodyVoice ? t.stopListening : t.speak}</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                {items.length > 0 && (
                  <ul className="space-y-1.5">
                    {items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center gap-2.5 bg-white/75 dark:bg-stone-900/50 rounded-xl px-3 py-2 border border-black/5 dark:border-white/10"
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
                                : 'border-stone-400 dark:border-stone-500 bg-white dark:bg-stone-800'
                            }`}
                            aria-label={item.done ? t.done : t.pending}
                          >
                            {item.done && <Check className="w-4 h-4" strokeWidth={3} />}
                          </button>
                        ) : (
                          <span className="w-2.5 h-2.5 rounded-full bg-stone-700 dark:bg-stone-300 shrink-0 ml-1" />
                        )}
                        <span
                          className={`flex-1 text-base text-devanagari ${
                            item.done
                              ? 'line-through text-stone-400 dark:text-stone-500'
                              : 'text-stone-800 dark:text-stone-100'
                          }`}
                        >
                          {item.text}
                        </span>
                        {item.amount && (
                          <span className="px-2 py-0.5 rounded-lg bg-black/5 dark:bg-white/10 text-xs font-semibold text-stone-700 dark:text-stone-200 shrink-0">
                            {item.amount}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setItems((prev) => prev.filter((p) => p.id !== item.id))}
                          aria-label={t.delete}
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-stone-400 hover:text-red-500 hover:bg-red-500/10 cursor-pointer shrink-0"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="bg-white/85 dark:bg-stone-900/60 rounded-2xl p-2.5 border border-black/10 dark:border-white/10 space-y-2">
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
                      className="flex-1 min-w-0 bg-transparent px-2 py-2 text-base text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none text-devanagari"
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
                          : 'bg-stone-900 dark:bg-amber-400 text-white dark:text-stone-900 hover:bg-stone-800 dark:hover:bg-amber-300'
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

                  <div className="flex items-center gap-2 pt-1 border-t border-black/6 dark:border-white/10">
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
                      className="flex-1 min-w-0 bg-stone-50 dark:bg-stone-800 rounded-xl px-3 py-2 text-sm text-stone-800 dark:text-stone-100 placeholder:text-stone-400 border border-stone-200 dark:border-stone-700 focus:outline-none focus:border-amber-400"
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
              </>
            )}

            {isPointVoice || isTitleVoice || isBodyVoice ? (
              <p className="text-sm font-semibold text-red-600 dark:text-red-400 flex items-center gap-2 px-1">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
                {t.listening} ({t.speechLang})
              </p>
            ) : null}

            {/* Media + Mode + Meta Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {/* 3-way mode switcher */}
                <div className="inline-flex bg-black/6 dark:bg-white/10 rounded-xl p-0.5">
                  <button
                    type="button"
                    onClick={() => setListType('checklist')}
                    className={`flex items-center gap-1 px-2.5 min-h-[36px] rounded-lg text-xs font-semibold cursor-pointer ${
                      listType === 'checklist'
                        ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-2xs'
                        : 'text-stone-600 dark:text-stone-300'
                    }`}
                  >
                    <CheckSquare className="w-3.5 h-3.5" />
                    <span>{t.checklistMode}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setListType('bullet')}
                    className={`flex items-center gap-1 px-2.5 min-h-[36px] rounded-lg text-xs font-semibold cursor-pointer ${
                      listType === 'bullet'
                        ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-2xs'
                        : 'text-stone-600 dark:text-stone-300'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>{t.bulletMode}</span>
                  </button>
                  <button
                    id="quick-mode-text-btn"
                    type="button"
                    onClick={() => setListType('text')}
                    className={`flex items-center gap-1 px-2.5 min-h-[36px] rounded-lg text-xs font-semibold cursor-pointer ${
                      listType === 'text'
                        ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-2xs'
                        : 'text-stone-600 dark:text-stone-300'
                    }`}
                  >
                    <AlignLeft className="w-3.5 h-3.5" />
                    <span>{l.textMode}</span>
                  </button>
                </div>

                {/* Add Photo button */}
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="flex items-center gap-1 px-2.5 min-h-[36px] rounded-xl bg-white/80 dark:bg-stone-800/80 border border-black/10 dark:border-white/10 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-white dark:hover:bg-stone-700 cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{l.addPhoto}</span>
                </button>

                {/* Open Drawing Pad button */}
                <button
                  type="button"
                  onClick={handleOpenDraw}
                  className="flex items-center gap-1 px-2.5 min-h-[36px] rounded-xl bg-white/80 dark:bg-stone-800/80 border border-black/10 dark:border-white/10 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-white dark:hover:bg-stone-700 cursor-pointer"
                >
                  <Brush className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span>{l.draw}</span>
                </button>

                {/* Date */}
                <label className="flex items-center gap-1 px-2.5 min-h-[36px] rounded-xl bg-white/80 dark:bg-stone-800/80 border border-black/10 dark:border-white/10 text-xs font-semibold text-stone-700 dark:text-stone-200 cursor-pointer">
                  <Calendar className="w-3.5 h-3.5 text-stone-500 dark:text-stone-400" />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="bg-transparent focus:outline-none text-xs font-semibold"
                  />
                </label>

                {/* Category */}
                <div className="relative flex items-center bg-white/80 dark:bg-stone-800/80 border border-black/10 dark:border-white/10 rounded-xl px-2.5 min-h-[36px] gap-1">
                  <CategoryIcon category={category} className="w-3.5 h-3.5 text-stone-600 dark:text-stone-300" />
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as NoteCategory)}
                    aria-label={t.categoryLabel}
                    className="bg-transparent text-xs font-semibold text-stone-700 dark:text-stone-200 focus:outline-none cursor-pointer pr-1"
                  >
                    {CATEGORY_LIST.map((cat) => (
                      <option key={cat} value={cat} className="bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100">
                        {t.categories[cat]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Colors */}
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
                    } ${color === c.id ? 'scale-110 ring-2 ring-stone-700 dark:ring-amber-300 ring-offset-1 dark:ring-offset-stone-900' : 'hover:scale-105'}`}
                  >
                    {color === c.id && <Check className="w-3.5 h-3.5 text-stone-800 dark:text-white" strokeWidth={3} />}
                  </button>
                ))}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/10 dark:border-white/10">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 min-h-[42px] rounded-xl text-sm font-semibold text-stone-600 dark:text-stone-300 hover:bg-black/6 dark:hover:bg-white/10 cursor-pointer"
                >
                  {t.cancel}
                </button>
                {draftSaved && (
                  <span className="hidden sm:inline text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    {l.autoDraftSaved}
                  </span>
                )}
              </div>
              <button
                id="quick-add-save-btn"
                type="button"
                onClick={handleSave}
                className="flex items-center gap-2 px-6 min-h-[44px] rounded-2xl bg-stone-900 dark:bg-amber-400 hover:bg-stone-800 dark:hover:bg-amber-300 text-white dark:text-stone-900 font-bold text-sm shadow-sm cursor-pointer"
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
