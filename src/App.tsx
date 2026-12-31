import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Lightbulb, Pin, ShieldCheck, X } from 'lucide-react';
import type { CardColor, FilterMode, NoteCard, NoteCategory, NoteImage, ViewMode } from './types';
import { TRANSLATIONS } from './i18n/translations';
import {
  useLanguageStorage,
  useNotesStorage,
  useTipDismissed,
} from './hooks/useLocalStorage';
import { useSpeechToText } from './hooks/useSpeechToText';
import { useInstallPrompt } from './hooks/useInstallPrompt';
import { useTheme } from './hooks/useTheme';
import { createId, getTodayISO } from './utils/dateUtils';
import {
  exportBackupJson,
  exportNotesToCsv,
  exportNotesToXlsx,
  importBackupFromJson,
  importNotesFromSpreadsheet,
} from './utils/excelUtils';
import { Header } from './components/Header';
import { QuickAddBar } from './components/QuickAddBar';
import { FilterBar } from './components/FilterBar';
import { NoteCardView } from './components/NoteCard';
import { NoteModal } from './components/NoteModal';
import { ExcelTableView } from './components/ExcelTableView';
import { ImportExportModal } from './components/ImportExportModal';
import { InstallAppModal } from './components/InstallAppModal';
import { DrawingPadModal } from './components/DrawingPadModal';
import { ImageViewerModal } from './components/ImageViewerModal';
import { EmptyState } from './components/EmptyState';
import { Toast, type ToastData } from './components/Toast';

export function App() {
  const [language, setLanguage] = useLanguageStorage();
  const [notes, setNotes] = useNotesStorage();
  const [tipDismissed, dismissTip] = useTipDismissed();
  const install = useInstallPrompt();
  const { themeMode, setThemeMode } = useTheme();

  const [viewMode, setViewMode] = useState<ViewMode>('cards');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [showDataModal, setShowDataModal] = useState(false);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [showDrawingPad, setShowDrawingPad] = useState(false);
  const [previewImage, setPreviewImage] = useState<NoteImage | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);

  const drawingCallbackRef = useRef<((img: NoteImage) => void) | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const t = TRANSLATIONS[language];

  const showToast = useCallback(
    (
      message: string,
      options?: {
        tone?: 'neutral' | 'success' | 'error';
        undoLabel?: string;
        onUndo?: () => void;
      }
    ) => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      setToast({
        id: Date.now(),
        message,
        tone: options?.tone ?? 'neutral',
        undoLabel: options?.undoLabel,
        onUndo: options?.onUndo,
      });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, options?.onUndo ? 5500 : 3200);
    },
    []
  );

  const handleSpeechError = useCallback(
    (err: 'unsupported' | 'denied' | 'error') => {
      if (err === 'unsupported') {
        showToast(t.voiceUnsupported, { tone: 'error' });
      } else if (err === 'denied') {
        showToast(t.voiceDenied, { tone: 'error' });
      } else {
        showToast(t.voiceError, { tone: 'error' });
      }
    },
    [showToast, t.voiceDenied, t.voiceError, t.voiceUnsupported]
  );

  const speech = useSpeechToText(t.speechLang, handleSpeechError);

  useEffect(() => {
    document.title = `${t.appName} • ${t.appSubtitle}`;
  }, [t.appName, t.appSubtitle]);

  const todayISO = getTodayISO();

  const filterCounts = useMemo<Record<FilterMode, number>>(() => {
    const active = notes.filter((n) => !n.archived);
    return {
      all: active.length,
      today: active.filter((n) => n.date === todayISO).length,
      pending: active.filter((n) => n.items.some((i) => !i.done)).length,
      done: active.filter((n) => n.items.length > 0 && n.items.every((i) => i.done)).length,
      pinned: active.filter((n) => n.pinned).length,
      archived: notes.filter((n) => n.archived).length,
    };
  }, [notes, todayISO]);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return notes.filter((note) => {
      if (filter === 'archived') {
        if (!note.archived) return false;
      } else {
        if (note.archived) return false;
        if (filter === 'today' && note.date !== todayISO) return false;
        if (filter === 'pending' && !note.items.some((i) => !i.done)) return false;
        if (filter === 'done' && !(note.items.length > 0 && note.items.every((i) => i.done))) {
          return false;
        }
        if (filter === 'pinned' && !note.pinned) return false;
      }

      if (!q) return true;
      const inTitle = note.title.toLowerCase().includes(q);
      const inBody = Boolean(note.bodyText && note.bodyText.toLowerCase().includes(q));
      const inCategory = t.categories[note.category].toLowerCase().includes(q);
      const inDate = note.date.toLowerCase().includes(q);
      const inItems = note.items.some(
        (i) =>
          i.text.toLowerCase().includes(q) || (i.amount && i.amount.toLowerCase().includes(q))
      );
      return inTitle || inBody || inCategory || inDate || inItems;
    });
  }, [notes, filter, searchQuery, todayISO, t.categories]);

  const pinnedCards = useMemo(
    () => (filter === 'archived' ? [] : filteredNotes.filter((n) => n.pinned)),
    [filteredNotes, filter]
  );
  const otherCards = useMemo(
    () => (filter === 'archived' ? filteredNotes : filteredNotes.filter((n) => !n.pinned)),
    [filteredNotes, filter]
  );

  const editingNote = useMemo(
    () => (editingNoteId ? notes.find((n) => n.id === editingNoteId) ?? null : null),
    [editingNoteId, notes]
  );

  const handleOpenDrawing = useCallback((onSave: (img: NoteImage) => void) => {
    drawingCallbackRef.current = onSave;
    setShowDrawingPad(true);
  }, []);

  // Handlers
  const handleAddNote = (newNote: NoteCard) => {
    setNotes((prev) => [newNote, ...prev]);
    if (filter === 'archived') setFilter('all');
    showToast(t.toastSaved, { tone: 'success' });
  };

  // Silent debounced auto-save for NoteModal
  const handleAutoSaveNote = useCallback((updated: NoteCard) => {
    setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
  }, [setNotes]);

  const handleToggleItem = (noteId: string, itemId: string) => {
    setNotes((prev) =>
      prev.map((note) => {
        if (note.id !== noteId) return note;
        return {
          ...note,
          updatedAt: new Date().toISOString(),
          items: note.items.map((item) =>
            item.id === itemId ? { ...item, done: !item.done } : item
          ),
        };
      })
    );
  };

  const handleQuickAddItem = (noteId: string, text: string) => {
    setNotes((prev) =>
      prev.map((note) => {
        if (note.id !== noteId) return note;
        return {
          ...note,
          updatedAt: new Date().toISOString(),
          items: [...note.items, { id: createId('item'), text, done: false }],
        };
      })
    );
  };

  const handleTogglePin = (noteId: string) => {
    const target = notes.find((n) => n.id === noteId);
    setNotes((prev) =>
      prev.map((n) =>
        n.id === noteId ? { ...n, pinned: !n.pinned, updatedAt: new Date().toISOString() } : n
      )
    );
    if (target) {
      showToast(target.pinned ? t.toastUnpinned : t.toastPinned);
    }
  };

  const handleToggleArchive = (noteId: string) => {
    const target = notes.find((n) => n.id === noteId);
    if (!target) return;
    const prevArchived = target.archived;
    setNotes((prev) =>
      prev.map((n) =>
        n.id === noteId
          ? {
              ...n,
              archived: !n.archived,
              pinned: n.archived ? n.pinned : false,
              updatedAt: new Date().toISOString(),
            }
          : n
      )
    );
    showToast(prevArchived ? t.toastRestored : t.toastArchived, {
      undoLabel: t.toastUndo,
      onUndo: () => {
        setNotes((prev) =>
          prev.map((n) => (n.id === noteId ? { ...n, archived: prevArchived } : n))
        );
      },
    });
  };

  const handleChangeColor = (noteId: string, color: CardColor) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === noteId ? { ...n, color, updatedAt: new Date().toISOString() } : n
      )
    );
  };

  const handleDeleteNote = (noteId: string) => {
    const snapshot = notes.find((n) => n.id === noteId);
    if (!snapshot) return;
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
    showToast(t.toastDeleted, {
      undoLabel: t.toastUndo,
      onUndo: () => {
        setNotes((prev) => [snapshot, ...prev]);
      },
    });
  };

  const handleUpdateExcelRow = (
    cardId: string,
    itemId: string,
    updates: {
      date?: string;
      category?: NoteCategory;
      cardTitle?: string;
      text?: string;
      done?: boolean;
      amount?: string;
    }
  ) => {
    setNotes((prev) =>
      prev.map((card) => {
        if (card.id !== cardId) return card;
        if (!itemId || itemId === '__body__') {
          return {
            ...card,
            date: updates.date ?? card.date,
            category: updates.category ?? card.category,
            title: updates.cardTitle ?? card.title,
            bodyText: updates.text !== undefined ? updates.text : card.bodyText,
            updatedAt: new Date().toISOString(),
          };
        }
        return {
          ...card,
          date: updates.date ?? card.date,
          category: updates.category ?? card.category,
          title: updates.cardTitle ?? card.title,
          updatedAt: new Date().toISOString(),
          items: card.items.map((item) => {
            if (item.id !== itemId) return item;
            return {
              ...item,
              text: updates.text ?? item.text,
              done: updates.done ?? item.done,
              amount: updates.amount !== undefined ? updates.amount || undefined : item.amount,
            };
          }),
        };
      })
    );
  };

  const handleAddExcelRow = (row: {
    date: string;
    category: NoteCategory;
    cardTitle: string;
    text: string;
    amount: string;
  }) => {
    const newItem = {
      id: createId('item'),
      text: row.text,
      done: false,
      amount: row.amount || undefined,
    };

    setNotes((prev) => {
      const match = prev.find(
        (c) => !c.archived && c.date === row.date && c.title.trim() === row.cardTitle.trim()
      );
      if (match) {
        return prev.map((c) =>
          c.id === match.id
            ? { ...c, items: [newItem, ...c.items], updatedAt: new Date().toISOString() }
            : c
        );
      }
      const now = new Date().toISOString();
      const newCard: NoteCard = {
        id: createId('note'),
        title: row.cardTitle,
        date: row.date,
        category: row.category,
        color: 'yellow',
        listType: 'checklist',
        items: [newItem],
        pinned: false,
        archived: false,
        createdAt: now,
        updatedAt: now,
      };
      return [newCard, ...prev];
    });
    showToast(t.toastSaved, { tone: 'success' });
  };

  const handleDeleteExcelRow = (cardId: string, itemId: string) => {
    const previousNotes = notes;
    setNotes((prev) =>
      prev
        .map((card) => {
          if (card.id !== cardId) return card;
          if (!itemId || itemId === '__body__') {
            return { ...card, bodyText: undefined };
          }
          return {
            ...card,
            items: card.items.filter((i) => i.id !== itemId),
          };
        })
        .filter((card) => card.items.length > 0 || Boolean(card.bodyText?.trim()) || (card.images && card.images.length > 0))
    );
    showToast(t.toastDeleted, {
      undoLabel: t.toastUndo,
      onUndo: () => setNotes(previousNotes),
    });
  };

  const handleExportXlsx = () => {
    exportNotesToXlsx(notes, language);
    showToast(t.toastExportedExcel, { tone: 'success' });
  };

  const handleExportCsv = () => {
    exportNotesToCsv(notes, language);
    showToast(t.toastExportedCsv, { tone: 'success' });
  };

  const handleImportSpreadsheet = async (file: File) => {
    try {
      const { cards, itemCount } = await importNotesFromSpreadsheet(file, language);
      if (cards.length === 0) {
        showToast(t.toastImportError, { tone: 'error' });
        return;
      }
      setNotes((prev) => [...cards, ...prev]);
      showToast(t.toastImported.replace('{count}', String(itemCount || cards.length)), {
        tone: 'success',
      });
    } catch {
      showToast(t.toastImportError, { tone: 'error' });
    }
  };

  const handleExportJson = () => {
    exportBackupJson(notes, language);
    showToast(t.toastExportedJson, { tone: 'success' });
  };

  const handleImportJson = async (file: File) => {
    try {
      const restored = await importBackupFromJson(file);
      if (restored.length === 0) {
        showToast(t.toastImportError, { tone: 'error' });
        return;
      }
      setNotes(restored);
      showToast(t.toastBackupRestored.replace('{count}', String(restored.length)), {
        tone: 'success',
      });
    } catch {
      showToast(t.toastImportError, { tone: 'error' });
    }
  };

  const handleClearAll = () => {
    const previous = notes;
    setNotes([]);
    showToast(t.toastDeleted, {
      undoLabel: t.toastUndo,
      onUndo: () => setNotes(previous),
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        language={language}
        onLanguageChange={setLanguage}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        themeMode={themeMode}
        onThemeModeChange={setThemeMode}
        onOpenDataModal={() => setShowDataModal(true)}
        showInstallButton={!install.isInstalled}
        onOpenInstall={() => setShowInstallModal(true)}
      />

      <main className="flex-1 px-4 sm:px-6 pt-5 pb-20 space-y-5">
        {!tipDismissed && (
          <div className="max-w-2xl mx-auto bg-amber-100/80 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm text-amber-950 dark:text-amber-100">
              <Lightbulb className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span className="text-devanagari">{t.tipText}</span>
            </div>
            <button
              type="button"
              onClick={dismissTip}
              className="px-3 min-h-[34px] rounded-xl bg-white/80 dark:bg-stone-800 hover:bg-white dark:hover:bg-stone-700 text-xs font-bold text-amber-900 dark:text-amber-200 cursor-pointer shrink-0 flex items-center gap-1"
            >
              <span>{t.gotIt}</span>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <QuickAddBar
          language={language}
          onAddNote={handleAddNote}
          onOpenDrawing={handleOpenDrawing}
          onPreviewImage={setPreviewImage}
          onNotifyError={(msg) => showToast(msg, { tone: 'error' })}
          isListening={speech.isListening}
          activeVoiceKey={speech.activeKey}
          onStartVoice={speech.start}
          onStopVoice={speech.stop}
        />

        <FilterBar
          language={language}
          filter={filter}
          onFilterChange={setFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          counts={filterCounts}
          isListening={speech.isListening}
          activeVoiceKey={speech.activeKey}
          onStartVoice={speech.start}
        />

        {viewMode === 'excel' ? (
          <ExcelTableView
            notes={filteredNotes}
            language={language}
            onUpdateRow={handleUpdateExcelRow}
            onAddRow={handleAddExcelRow}
            onDeleteRow={handleDeleteExcelRow}
            onExportXlsx={handleExportXlsx}
            onExportCsv={handleExportCsv}
            onImportSpreadsheet={handleImportSpreadsheet}
            isListening={speech.isListening}
            activeVoiceKey={speech.activeKey}
            onStartVoice={speech.start}
          />
        ) : filteredNotes.length === 0 ? (
          <EmptyState
            language={language}
            filter={filter}
            hasSearch={Boolean(searchQuery.trim())}
            onResetFilters={() => {
              setFilter('all');
              setSearchQuery('');
            }}
          />
        ) : (
          <div className="max-w-6xl mx-auto w-full space-y-6">
            {pinnedCards.length > 0 && (
              <section className="space-y-3" aria-label={t.pinnedSection}>
                <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1.5 px-1">
                  <Pin className="w-3.5 h-3.5 fill-current" />
                  <span>{t.pinnedSection}</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
                  {pinnedCards.map((note) => (
                    <NoteCardView
                      key={note.id}
                      note={note}
                      language={language}
                      onToggleItem={handleToggleItem}
                      onQuickAddItem={handleQuickAddItem}
                      onTogglePin={handleTogglePin}
                      onToggleArchive={handleToggleArchive}
                      onChangeColor={handleChangeColor}
                      onDelete={handleDeleteNote}
                      onEdit={(n) => setEditingNoteId(n.id)}
                      onPreviewImage={setPreviewImage}
                    />
                  ))}
                </div>
              </section>
            )}

            {otherCards.length > 0 && (
              <section
                className="space-y-3"
                aria-label={filter === 'archived' ? t.archivedSection : t.otherSection}
              >
                {(pinnedCards.length > 0 || filter === 'archived') && (
                  <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 px-1">
                    {filter === 'archived' ? t.archivedSection : t.otherSection}
                  </h2>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
                  {otherCards.map((note) => (
                    <NoteCardView
                      key={note.id}
                      note={note}
                      language={language}
                      onToggleItem={handleToggleItem}
                      onQuickAddItem={handleQuickAddItem}
                      onTogglePin={handleTogglePin}
                      onToggleArchive={handleToggleArchive}
                      onChangeColor={handleChangeColor}
                      onDelete={handleDeleteNote}
                      onEdit={(n) => setEditingNoteId(n.id)}
                      onPreviewImage={setPreviewImage}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      <footer className="py-4 px-4 text-center text-xs text-stone-500 dark:text-stone-400 flex items-center justify-center gap-1.5 border-t border-stone-200/60 dark:border-stone-800 bg-white/40 dark:bg-stone-900/40">
        <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span>
          {t.savedOffline} • {t.utf8Note}
        </span>
      </footer>

      {editingNote && (
        <NoteModal
          note={editingNote}
          language={language}
          onAutoSave={handleAutoSaveNote}
          onDelete={handleDeleteNote}
          onClose={() => setEditingNoteId(null)}
          onOpenDrawing={handleOpenDrawing}
          onPreviewImage={setPreviewImage}
          onNotifyError={(msg) => showToast(msg, { tone: 'error' })}
          isListening={speech.isListening}
          activeVoiceKey={speech.activeKey}
          onStartVoice={speech.start}
        />
      )}

      {showDrawingPad && (
        <DrawingPadModal
          language={language}
          onSave={(img) => drawingCallbackRef.current?.(img)}
          onClose={() => {
            setShowDrawingPad(false);
            drawingCallbackRef.current = null;
          }}
        />
      )}

      {previewImage && (
        <ImageViewerModal
          image={previewImage}
          onClose={() => setPreviewImage(null)}
        />
      )}

      {showDataModal && (
        <ImportExportModal
          language={language}
          totalCards={notes.length}
          onClose={() => setShowDataModal(false)}
          onExportXlsx={handleExportXlsx}
          onExportCsv={handleExportCsv}
          onImportSpreadsheet={handleImportSpreadsheet}
          onExportJson={handleExportJson}
          onImportJson={handleImportJson}
          onClearAll={handleClearAll}
        />
      )}

      {showInstallModal && (
        <InstallAppModal
          language={language}
          canPrompt={install.canPrompt}
          isIos={install.isIos}
          onPromptInstall={async () => {
            const accepted = await install.promptInstall();
            if (accepted) setShowInstallModal(false);
          }}
          onClose={() => setShowInstallModal(false)}
        />
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default App;
