import {
  Download,
  FileSpreadsheet,
  FolderSync,
  LayoutGrid,
  Monitor,
  Moon,
  Sun,
  Table2,
} from 'lucide-react';
import type { Language, ThemeMode, ViewMode } from '../types';
import { LANGUAGE_LIST, TRANSLATIONS } from '../i18n/translations';
import { EnglishFlag, IndiaFlag } from './CategoryBadge';

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  themeMode: ThemeMode;
  onThemeModeChange: (mode: ThemeMode) => void;
  onOpenDataModal: () => void;
  showInstallButton?: boolean;
  onOpenInstall?: () => void;
}

const INSTALL_BTN_LABEL: Record<Language, string> = {
  mr: 'ॲप डाउनलोड',
  hi: 'ऐप डाउनलोड',
  en: 'Install App',
};

const THEME_LABELS: Record<Language, Record<ThemeMode, string>> = {
  mr: { light: 'लाईट मोड', dark: 'डार्क मोड', system: 'सिस्टीम मोड' },
  hi: { light: 'लाइट मोड', dark: 'डार्क मोड', system: 'सिस्टम मोड' },
  en: { light: 'Light mode', dark: 'Dark mode', system: 'System theme' },
};

export function Header({
  language,
  onLanguageChange,
  viewMode,
  onViewModeChange,
  themeMode,
  onThemeModeChange,
  onOpenDataModal,
  showInstallButton = false,
  onOpenInstall,
}: HeaderProps) {
  const t = TRANSLATIONS[language];
  const themeLabel = THEME_LABELS[language];

  return (
    <header className="sticky top-0 z-30 bg-[#FAF8F4]/92 dark:bg-[#1B1A18]/92 backdrop-blur-md border-b border-stone-200/80 dark:border-stone-800 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col gap-3">
        {/* Top Row: Logo + Theme Toggle + Language Switcher */}
        <div className="flex items-center justify-between gap-2.5 flex-wrap">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="./icon-192.png"
              alt={t.appName}
              className="w-11 h-11 rounded-2xl shadow-sm object-cover shrink-0 border border-amber-500/25"
            />
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-extrabold text-stone-900 dark:text-stone-50 leading-tight truncate text-devanagari tracking-tight">
                {t.appName}
              </h1>
              <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 leading-tight truncate">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Theme Mode Switcher: Light / Dark / System */}
            <div
              className="flex items-center bg-stone-200/65 dark:bg-stone-800/90 p-1 rounded-2xl gap-0.5"
              role="group"
              aria-label="Theme switcher"
            >
              {(
                [
                  { mode: 'light' as ThemeMode, Icon: Sun },
                  { mode: 'dark' as ThemeMode, Icon: Moon },
                  { mode: 'system' as ThemeMode, Icon: Monitor },
                ] as const
              ).map(({ mode, Icon }) => {
                const active = themeMode === mode;
                return (
                  <button
                    key={mode}
                    id={`theme-btn-${mode}`}
                    type="button"
                    onClick={() => onThemeModeChange(mode)}
                    title={themeLabel[mode]}
                    aria-label={themeLabel[mode]}
                    aria-pressed={active}
                    className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-stone-600 text-amber-600 dark:text-amber-300 shadow-xs'
                        : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                );
              })}
            </div>

            {/* Prominent Language Switcher (Icon/Flag + Native Label) */}
            <div
              className="flex items-center bg-stone-200/65 dark:bg-stone-800/90 p-1 rounded-2xl gap-1"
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
                    className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 min-h-[38px] rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-stone-600 text-stone-900 dark:text-white shadow-sm'
                        : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-stone-700/60'
                    }`}
                  >
                    {item.code === 'en' ? <EnglishFlag /> : <IndiaFlag />}
                    <span className="text-devanagari">{item.nativeName}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Row: View Toggle (Cards / Excel Table) + Install + Backup */}
        <div className="flex items-center justify-between gap-2.5 flex-wrap">
          <div
            className="inline-flex items-center bg-white dark:bg-[#252422] border border-stone-200/90 dark:border-stone-700 p-1 rounded-2xl shadow-2xs gap-1"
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
                  : 'text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-700/60'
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
                  : 'text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-700/60'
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
              className="flex items-center gap-2 px-4 min-h-[44px] rounded-2xl bg-white dark:bg-[#252422] border border-stone-200/90 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-700/60 text-sm font-semibold shadow-2xs transition-all cursor-pointer"
            >
              {viewMode === 'excel' ? (
                <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              ) : (
                <FolderSync className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              )}
              <span>{t.backupRestore}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
