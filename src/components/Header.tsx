import {
  Download,
  FileSpreadsheet,
  FolderSync,
  LayoutGrid,
  Table2,
} from 'lucide-react';
import type { Language, ViewMode } from '../types';
import { LANGUAGE_LIST, TRANSLATIONS } from '../i18n/translations';
import { EnglishFlag, IndiaFlag } from './CategoryBadge';

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onOpenDataModal: () => void;
  showInstallButton?: boolean;
  onOpenInstall?: () => void;
}

const INSTALL_BTN_LABEL: Record<Language, string> = {
  mr: 'ॲप डाउनलोड',
  hi: 'ऐप डाउनलोड',
  en: 'Install App',
};

export function Header({
  language,
  onLanguageChange,
  viewMode,
  onViewModeChange,
  onOpenDataModal,
  showInstallButton = false,
  onOpenInstall,
}: HeaderProps) {
  const t = TRANSLATIONS[language];

  return (
    <header className="sticky top-0 z-30 bg-[#FAF8F4]/92 backdrop-blur-md border-b border-stone-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col gap-3">
        {/* Top Row: Logo + Language Switcher + Backup */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="./icon-192.png"
              alt={t.appName}
              className="w-11 h-11 rounded-2xl shadow-sm object-cover shrink-0 border border-amber-500/20"
            />
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-stone-900 leading-tight truncate text-devanagari">
                {t.appName}
              </h1>
              <p className="text-xs sm:text-sm text-stone-500 leading-tight truncate">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          {/* Prominent Language Switcher (Icon/Flag + Native Label) */}
          <div
            className="flex items-center bg-stone-200/65 p-1 rounded-2xl gap-1"
            role="group"
            aria-label="Language switcher"
          >
            {LANGUAGE_LIST.map((item) => {
              const active = language === item.code;
              return (
                <button
                  key={item.code}
                  id={`lang-btn-${item.code}`}
                  type="button"
                  onClick={() => onLanguageChange(item.code)}
                  aria-pressed={active}
                  className={`flex items-center gap-1.5 px-3 sm:px-3.5 min-h-[40px] rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-stone-900 shadow-sm'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-white/50'
                  }`}
                >
                  {item.code === 'en' ? <EnglishFlag /> : <IndiaFlag />}
                  <span className="text-devanagari">{item.nativeName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Row: Prominent View Toggle (Cards / Excel Table) + Install + Backup */}
        <div className="flex items-center justify-between gap-2.5 flex-wrap">
          <div
            className="inline-flex items-center bg-white border border-stone-200/90 p-1 rounded-2xl shadow-2xs gap-1"
            role="tablist"
            aria-label="View mode"
          >
            <button
              id="view-cards-btn"
              type="button"
              role="tab"
              aria-selected={viewMode === 'cards'}
              onClick={() => onViewModeChange('cards')}
              className={`flex items-center gap-2 px-4 min-h-[42px] rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-amber-400 text-stone-900 shadow-2xs'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              <LayoutGrid className="w-4 h-4 shrink-0" />
              <span>{t.cardView}</span>
            </button>
            <button
              id="view-excel-btn"
              type="button"
              role="tab"
              aria-selected={viewMode === 'excel'}
              onClick={() => onViewModeChange('excel')}
              className={`flex items-center gap-2 px-4 min-h-[42px] rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                viewMode === 'excel'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              <Table2 className="w-4 h-4 shrink-0" />
              <span>{t.excelView}</span>
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {showInstallButton && onOpenInstall && (
              <button
                id="header-install-btn"
                type="button"
                onClick={onOpenInstall}
                className="flex items-center gap-1.5 px-4 min-h-[44px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-2xs transition-all cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span className="text-devanagari">{INSTALL_BTN_LABEL[language]}</span>
              </button>
            )}

            <button
              id="open-data-modal-btn"
              type="button"
              onClick={onOpenDataModal}
              className="flex items-center gap-2 px-4 min-h-[44px] rounded-2xl bg-white border border-stone-200/90 text-stone-700 hover:bg-stone-50 hover:border-stone-300 text-sm font-semibold shadow-2xs transition-all cursor-pointer"
            >
              {viewMode === 'excel' ? (
                <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <FolderSync className="w-4 h-4 text-amber-600 shrink-0" />
              )}
              <span>{t.backupRestore}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
