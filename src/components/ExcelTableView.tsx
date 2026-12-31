import { useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  CheckCircle2,
  CircleDashed,
  Download,
  FileSpreadsheet,
  Mic,
  MicOff,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { CATEGORY_LIST, type Language, type NoteCard, type NoteCategory } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { flattenNotesToRows } from '../utils/excelUtils';
import { getTodayISO } from '../utils/dateUtils';
import { CategoryIcon } from './CategoryBadge';

interface ExcelTableViewProps {
  notes: NoteCard[];
  language: Language;
  onUpdateRow: (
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
  ) => void;
  onAddRow: (row: {
    date: string;
    category: NoteCategory;
    cardTitle: string;
    text: string;
    amount: string;
  }) => void;
  onDeleteRow: (cardId: string, itemId: string) => void;
  onExportXlsx: () => void;
  onExportCsv: () => void;
  onImportSpreadsheet: (file: File) => void;
  isListening: boolean;
  activeVoiceKey: string | null;
  onStartVoice: (key: string, onText: (text: string) => void) => void;
}

export function ExcelTableView({
  notes,
  language,
  onUpdateRow,
  onAddRow,
  onDeleteRow,
  onExportXlsx,
  onExportCsv,
  onImportSpreadsheet,
  isListening,
  activeVoiceKey,
  onStartVoice,
}: ExcelTableViewProps) {
  const t = TRANSLATIONS[language];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [sortBy, setSortBy] = useState<'date' | 'status'>('date');
  const [sortAsc, setSortAsc] = useState(false);

  const [newDate, setNewDate] = useState(getTodayISO());
  const [newCategory, setNewCategory] = useState<NoteCategory>('market');
  const [newTitle, setNewTitle] = useState('');
  const [newText, setNewText] = useState('');
  const [newAmount, setNewAmount] = useState('');

  const isRowVoice = isListening && activeVoiceKey === 'excel_new_text';

  const rows = useMemo(() => {
    const flat = flattenNotesToRows(notes);
    return [...flat].sort((a, b) => {
      if (sortBy === 'status') {
        return sortAsc ? Number(a.done) - Number(b.done) : Number(b.done) - Number(a.done);
      }
      return sortAsc ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date);
    });
  }, [notes, sortBy, sortAsc]);

  const handleSort = (col: 'date' | 'status') => {
    if (sortBy === col) {
      setSortAsc((p) => !p);
    } else {
      setSortBy(col);
      setSortAsc(col === 'status');
    }
  };

  const handleAddRowSubmit = () => {
    const cleanedText = newText.trim();
    if (!cleanedText) return;
    onAddRow({
      date: newDate || getTodayISO(),
      category: newCategory,
      cardTitle: newTitle.trim() || t.categories[newCategory],
      text: cleanedText,
      amount: newAmount.trim(),
    });
    setNewText('');
    setNewAmount('');
  };

  return (
    <section className="max-w-6xl mx-auto w-full space-y-4">
      <div className="bg-white dark:bg-[#232220] rounded-3xl border border-stone-200/90 dark:border-stone-700 shadow-xs p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 text-devanagari">
              {t.excelView} ({rows.length})
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">{t.excelHint}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            id="excel-export-xlsx-btn"
            type="button"
            onClick={onExportXlsx}
            className="flex items-center gap-2 px-4 min-h-[44px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-xs cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>{t.exportExcel}</span>
          </button>

          <button
            id="excel-export-csv-btn"
            type="button"
            onClick={onExportCsv}
            className="flex items-center gap-2 px-4 min-h-[44px] rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-700/60 text-sm font-semibold cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>{t.exportCsv}</span>
          </button>

          <button
            id="excel-import-btn"
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-4 min-h-[44px] rounded-2xl bg-stone-900 dark:bg-stone-100 hover:bg-stone-800 dark:hover:bg-white text-white dark:text-stone-900 text-sm font-semibold cursor-pointer transition-colors"
          >
            <Upload className="w-4 h-4 shrink-0" />
            <span>{t.importFile}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onImportSpreadsheet(file);
                e.target.value = '';
              }
            }}
          />
        </div>
      </div>

      <div className="bg-white dark:bg-[#232220] rounded-3xl border border-stone-200/90 dark:border-stone-700 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="bg-stone-100/90 dark:bg-[#2C2B28] border-b border-stone-200 dark:border-stone-700 text-xs sm:text-sm font-bold text-stone-700 dark:text-stone-200">
                <th className="py-3 px-3 w-36 border-r border-stone-200/70 dark:border-stone-700">
                  <button
                    type="button"
                    onClick={() => handleSort('date')}
                    className="flex items-center gap-1.5 hover:text-stone-900 dark:hover:text-white cursor-pointer"
                  >
                    <span>{t.colDate}</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-stone-400" />
                  </button>
                </th>
                <th className="py-3 px-3 w-36 border-r border-stone-200/70 dark:border-stone-700">{t.colCategory}</th>
                <th className="py-3 px-3 w-44 border-r border-stone-200/70 dark:border-stone-700">{t.colCard}</th>
                <th className="py-3 px-3 border-r border-stone-200/70 dark:border-stone-700">{t.colNote}</th>
                <th className="py-3 px-3 w-32 border-r border-stone-200/70 dark:border-stone-700">
                  <button
                    type="button"
                    onClick={() => handleSort('status')}
                    className="flex items-center gap-1.5 hover:text-stone-900 dark:hover:text-white cursor-pointer"
                  >
                    <span>{t.colStatus}</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-stone-400" />
                  </button>
                </th>
                <th className="py-3 px-3 w-36 border-r border-stone-200/70 dark:border-stone-700">{t.colAmount}</th>
                <th className="py-3 px-3 w-16 text-center">{t.colActions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/80 dark:divide-stone-700/80 text-sm sm:text-[15px]">
              <tr className="bg-amber-50/60 dark:bg-amber-500/10">
                <td className="p-2 border-r border-stone-200/70 dark:border-stone-700">
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full bg-white dark:bg-stone-800 border border-amber-200 dark:border-amber-700/60 rounded-xl px-2 py-2 text-xs sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none focus:border-amber-400"
                  />
                </td>
                <td className="p-2 border-r border-stone-200/70 dark:border-stone-700">
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as NoteCategory)}
                    className="w-full bg-white dark:bg-stone-800 border border-amber-200 dark:border-amber-700/60 rounded-xl px-2 py-2 text-xs sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none focus:border-amber-400"
                  >
                    {CATEGORY_LIST.map((cat) => (
                      <option key={cat} value={cat}>
                        {t.categories[cat]}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="p-2 border-r border-stone-200/70 dark:border-stone-700">
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder={t.categories[newCategory]}
                    className="w-full bg-white dark:bg-stone-800 border border-amber-200 dark:border-amber-700/60 rounded-xl px-2.5 py-2 text-sm text-stone-800 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:border-amber-400 text-devanagari"
                  />
                </td>
                <td className="p-2 border-r border-stone-200/70 dark:border-stone-700">
                  <div className="flex items-center gap-1.5">
                    <input
                      id="excel-new-note-input"
                      type="text"
                      value={newText}
                      onChange={(e) => setNewText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddRowSubmit();
                        }
                      }}
                      placeholder={t.pointPlaceholder}
                      className="flex-1 min-w-0 bg-white dark:bg-stone-800 border border-amber-200 dark:border-amber-700/60 rounded-xl px-2.5 py-2 text-sm text-stone-800 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:border-amber-400 text-devanagari"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onStartVoice('excel_new_text', (spoken) =>
                          setNewText((prev) => (prev ? `${prev} ${spoken}` : spoken))
                        )
                      }
                      aria-label={t.speak}
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 cursor-pointer ${
                        isRowVoice
                          ? 'bg-red-600 text-white animate-mic-ring'
                          : 'bg-stone-900 dark:bg-amber-400 text-white dark:text-stone-900'
                      }`}
                    >
                      {isRowVoice ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </button>
                  </div>
                </td>
                <td className="p-2 border-r border-stone-200/70 dark:border-stone-700 text-center">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-200">
                    <CircleDashed className="w-3.5 h-3.5" />
                    {t.pending}
                  </span>
                </td>
                <td className="p-2 border-r border-stone-200/70 dark:border-stone-700">
                  <input
                    type="text"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddRowSubmit();
                      }
                    }}
                    placeholder={t.amountPlaceholder}
                    className="w-full bg-white dark:bg-stone-800 border border-amber-200 dark:border-amber-700/60 rounded-xl px-2.5 py-2 text-sm text-stone-800 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:border-amber-400"
                  />
                </td>
                <td className="p-2 text-center">
                  <button
                    id="excel-add-row-btn"
                    type="button"
                    onClick={handleAddRowSubmit}
                    title={t.addRow}
                    aria-label={t.addRow}
                    className="w-10 h-10 mx-auto rounded-xl bg-amber-400 hover:bg-amber-500 text-stone-900 flex items-center justify-center shadow-2xs cursor-pointer"
                  >
                    <Plus className="w-5 h-5" strokeWidth={2.5} />
                  </button>
                </td>
              </tr>

              {rows.map((row) => (
                <tr
                  key={`${row.cardId}-${row.itemId || 'empty'}`}
                  className={`transition-colors ${
                    row.done
                      ? 'bg-stone-50/70 dark:bg-stone-900/40'
                      : 'hover:bg-amber-50/30 dark:hover:bg-stone-800/50'
                  }`}
                >
                  <td className="p-1.5 border-r border-stone-200/60 dark:border-stone-700/70">
                    <input
                      type="date"
                      value={row.date}
                      onChange={(e) =>
                        onUpdateRow(row.cardId, row.itemId, { date: e.target.value })
                      }
                      className="w-full bg-transparent hover:bg-stone-100 dark:hover:bg-stone-800 focus:bg-white dark:focus:bg-stone-900 rounded-lg px-2 py-2 text-xs sm:text-sm text-stone-700 dark:text-stone-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </td>
                  <td className="p-1.5 border-r border-stone-200/60 dark:border-stone-700/70">
                    <div className="flex items-center gap-1.5 px-1.5">
                      <CategoryIcon category={row.category} className="w-3.5 h-3.5 text-stone-500 dark:text-stone-400 shrink-0" />
                      <select
                        value={row.category}
                        onChange={(e) =>
                          onUpdateRow(row.cardId, row.itemId, {
                            category: e.target.value as NoteCategory,
                          })
                        }
                        className="w-full bg-transparent py-2 text-xs sm:text-sm font-medium text-stone-700 dark:text-stone-200 focus:outline-none cursor-pointer"
                      >
                        {CATEGORY_LIST.map((cat) => (
                          <option key={cat} value={cat} className="bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100">
                            {t.categories[cat]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td className="p-1.5 border-r border-stone-200/60 dark:border-stone-700/70">
                    <input
                      type="text"
                      value={row.cardTitle}
                      onChange={(e) =>
                        onUpdateRow(row.cardId, row.itemId, { cardTitle: e.target.value })
                      }
                      className="w-full bg-transparent hover:bg-stone-100 dark:hover:bg-stone-800 focus:bg-white dark:focus:bg-stone-900 rounded-lg px-2 py-2 text-sm font-semibold text-stone-800 dark:text-stone-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-devanagari"
                    />
                  </td>
                  <td className="p-1.5 border-r border-stone-200/60 dark:border-stone-700/70">
                    <input
                      type="text"
                      value={row.text}
                      onChange={(e) =>
                        onUpdateRow(row.cardId, row.itemId, { text: e.target.value })
                      }
                      className={`w-full bg-transparent hover:bg-stone-100 dark:hover:bg-stone-800 focus:bg-white dark:focus:bg-stone-900 rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 text-devanagari ${
                        row.done
                          ? 'line-through text-stone-400 dark:text-stone-500'
                          : 'text-stone-900 dark:text-stone-100 font-medium'
                      }`}
                    />
                  </td>
                  <td className="p-1.5 border-r border-stone-200/60 dark:border-stone-700/70 text-center">
                    <button
                      type="button"
                      disabled={!row.itemId || row.itemId === '__body__'}
                      onClick={() =>
                        onUpdateRow(row.cardId, row.itemId, { done: !row.done })
                      }
                      className={`inline-flex items-center gap-1.5 px-3 min-h-[34px] rounded-full text-xs font-bold transition-all cursor-pointer disabled:opacity-50 ${
                        row.done
                          ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-200'
                          : 'bg-orange-100 dark:bg-orange-500/20 text-orange-800 dark:text-orange-200 hover:bg-orange-200'
                      }`}
                    >
                      {row.done ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <CircleDashed className="w-3.5 h-3.5" />
                      )}
                      <span>{row.done ? t.done : t.pending}</span>
                    </button>
                  </td>
                  <td className="p-1.5 border-r border-stone-200/60 dark:border-stone-700/70">
                    <input
                      type="text"
                      value={row.amount}
                      onChange={(e) =>
                        onUpdateRow(row.cardId, row.itemId, { amount: e.target.value })
                      }
                      placeholder="—"
                      className="w-full bg-transparent hover:bg-stone-100 dark:hover:bg-stone-800 focus:bg-white dark:focus:bg-stone-900 rounded-lg px-2 py-2 text-sm text-stone-700 dark:text-stone-200 placeholder:text-stone-300 dark:placeholder:text-stone-600 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </td>
                  <td className="p-1.5 text-center">
                    <button
                      type="button"
                      onClick={() => onDeleteRow(row.cardId, row.itemId)}
                      title={t.delete}
                      aria-label={t.delete}
                      className="w-9 h-9 mx-auto rounded-xl flex items-center justify-center text-stone-400 hover:bg-red-100 dark:hover:bg-red-500/20 hover:text-red-600 dark:hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-2.5 bg-stone-50 dark:bg-[#1E1D1B] border-t border-stone-200/80 dark:border-stone-700 flex items-center justify-between text-xs sm:text-sm text-stone-500 dark:text-stone-400">
          <span>
            {t.totalRows}: <strong className="text-stone-800 dark:text-stone-100">{rows.length}</strong>
          </span>
          <span>{t.utf8Note}</span>
        </div>
      </div>
    </section>
  );
}
