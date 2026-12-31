import {
  Archive,
  CalendarCheck,
  CheckCircle2,
  CircleDashed,
  Layers,
  Mic,
  MicOff,
  Pin,
  Search,
  X,
} from 'lucide-react';
import type { FilterMode, Language } from '../types';
import { TRANSLATIONS } from '../i18n/translations';

interface FilterBarProps {
  language: Language;
  filter: FilterMode;
  onFilterChange: (mode: FilterMode) => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  counts: Record<FilterMode, number>;
  isListening: boolean;
  activeVoiceKey: string | null;
  onStartVoice: (key: string, onText: (text: string) => void) => void;
}

export function FilterBar({
  language,
  filter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  counts,
  isListening,
  activeVoiceKey,
  onStartVoice,
}: FilterBarProps) {
  const t = TRANSLATIONS[language];
  const isSearchVoice = isListening && activeVoiceKey === 'search';

  const filterItems: Array<{
    mode: FilterMode;
    label: string;
    icon: typeof Layers;
    activeClass: string;
  }> = [
    { mode: 'today', label: t.filterToday, icon: CalendarCheck, activeClass: 'bg-amber-400 text-stone-900 border-amber-500/40' },
    { mode: 'all', label: t.filterAll, icon: Layers, activeClass: 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 border-stone-900 dark:border-stone-100' },
    { mode: 'pending', label: t.filterPending, icon: CircleDashed, activeClass: 'bg-orange-500 text-white border-orange-600' },
    { mode: 'done', label: t.filterDone, icon: CheckCircle2, activeClass: 'bg-emerald-600 text-white border-emerald-700' },
    { mode: 'pinned', label: t.filterPinned, icon: Pin, activeClass: 'bg-blue-600 text-white border-blue-700' },
    { mode: 'archived', label: t.filterArchived, icon: Archive, activeClass: 'bg-stone-600 text-white border-stone-700' },
  ];

  return (
    <section className="max-w-6xl mx-auto w-full flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 md:pb-0"
        role="tablist"
        aria-label="Quick filters"
      >
        {filterItems.map(({ mode, label, icon: Icon, activeClass }) => {
          const isActive = filter === mode;
          return (
            <button
              key={mode}
              id={`filter-btn-${mode}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onFilterChange(mode)}
              className={`flex items-center gap-1.5 px-3.5 min-h-[42px] rounded-2xl border text-sm font-semibold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                isActive
                  ? `${activeClass} shadow-xs`
                  : 'bg-white dark:bg-[#232220] border-stone-200/90 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-800'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="text-devanagari">{label}</span>
              <span
                className={`ml-0.5 px-1.5 py-0.5 rounded-full text-xs leading-none ${
                  isActive
                    ? 'bg-black/15 text-current'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400'
                }`}
              >
                {counts[mode]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-1.5 bg-white dark:bg-[#232220] border border-stone-200/90 dark:border-stone-700 rounded-2xl px-3 min-h-[44px] w-full md:w-72 shadow-2xs focus-within:border-amber-400 focus-within:ring-2 focus-within:ring-amber-200/60 dark:focus-within:ring-amber-500/20 transition-all">
        <Search className="w-4 h-4 text-stone-400 shrink-0" />
        <input
          id="search-notes-input"
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="flex-1 bg-transparent text-sm sm:text-base text-stone-800 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none min-w-0 text-devanagari"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label={t.clearSearch}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-700 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        <button
          id="search-voice-btn"
          type="button"
          onClick={() => onStartVoice('search', (spoken) => onSearchChange(spoken))}
          aria-label={isSearchVoice ? t.stopListening : t.speak}
          title={t.voiceHint}
          className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer shrink-0 ${
            isSearchVoice
              ? 'bg-red-600 text-white animate-mic-ring'
              : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-stone-700'
          }`}
        >
          {isSearchVoice ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>
      </div>
    </section>
  );
}
