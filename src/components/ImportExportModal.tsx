import { useRef } from 'react';
import {
  Download,
  FileJson,
  FileSpreadsheet,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { Language } from '../types';
import { TRANSLATIONS } from '../i18n/translations';

interface ImportExportModalProps {
  language: Language;
  totalCards: number;
  onClose: () => void;
  onExportXlsx: () => void;
  onExportCsv: () => void;
  onImportSpreadsheet: (file: File) => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onClearAll: () => void;
}

export function ImportExportModal({
  language,
  totalCards,
  onClose,
  onExportXlsx,
  onExportCsv,
  onImportSpreadsheet,
  onExportJson,
  onImportJson,
  onClearAll,
}: ImportExportModalProps) {
  const t = TRANSLATIONS[language];
  const sheetInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={t.dataTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl bg-[#FAF9F6] dark:bg-[#1E1D1B] rounded-3xl border border-stone-200 dark:border-stone-700 shadow-2xl overflow-hidden animate-fade-up">
        <div className="px-6 py-4 bg-white dark:bg-[#252422] border-b border-stone-200 dark:border-stone-700 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-stone-900 dark:text-stone-50 text-devanagari">{t.dataTitle}</h2>
            <p className="text-sm text-stone-500 dark:text-stone-400 mt-0.5">{t.dataSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-stone-500 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-700 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="bg-white dark:bg-[#252422] rounded-2xl border border-emerald-200/80 dark:border-emerald-700/50 p-4 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">{t.excelSectionTitle}</h3>
                <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">{t.excelSectionDesc}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onExportXlsx}
                className="flex items-center justify-center gap-2 px-4 min-h-[46px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>{t.exportExcel}</span>
              </button>
              <button
                type="button"
                onClick={onExportCsv}
                className="flex items-center justify-center gap-2 px-4 min-h-[46px] rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-700/60 text-sm font-semibold cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>{t.exportCsv}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => sheetInputRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 px-4 min-h-[46px] rounded-2xl border-2 border-dashed border-stone-300 dark:border-stone-600 hover:border-emerald-500 hover:bg-emerald-50/40 dark:hover:bg-emerald-500/10 text-stone-700 dark:text-stone-200 text-sm font-semibold cursor-pointer transition-colors"
            >
              <Upload className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{t.importFile}</span>
            </button>
            <input
              ref={sheetInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onImportSpreadsheet(file);
                  e.target.value = '';
                  onClose();
                }
              }}
            />
          </div>

          <div className="bg-white dark:bg-[#252422] rounded-2xl border border-amber-200/80 dark:border-amber-700/50 p-4 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 flex items-center justify-center shrink-0">
                <FileJson className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">{t.jsonSectionTitle}</h3>
                <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">{t.jsonSectionDesc}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onExportJson}
                className="flex items-center justify-center gap-2 px-4 min-h-[46px] rounded-2xl bg-amber-400 hover:bg-amber-500 text-stone-900 text-sm font-semibold cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>{t.exportJson}</span>
              </button>
              <button
                type="button"
                onClick={() => jsonInputRef.current?.click()}
                className="flex items-center justify-center gap-2 px-4 min-h-[46px] rounded-2xl bg-stone-900 dark:bg-stone-100 hover:bg-stone-800 dark:hover:bg-white text-white dark:text-stone-900 text-sm font-semibold cursor-pointer transition-colors"
              >
                <Upload className="w-4 h-4 shrink-0" />
                <span>{t.importJson}</span>
              </button>
            </div>
            <input
              ref={jsonInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onImportJson(file);
                  e.target.value = '';
                  onClose();
                }
              }}
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 dark:text-stone-400">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              {t.savedOffline} ({totalCards})
            </span>

            {totalCards > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(t.confirmClearAll)) {
                    onClearAll();
                    onClose();
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl text-xs font-semibold text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t.clearAllDemo}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
