import { Archive, NotebookPen, Search } from 'lucide-react';
import type { FilterMode, Language } from '../types';
import { TRANSLATIONS } from '../i18n/translations';

interface EmptyStateProps {
  language: Language;
  filter: FilterMode;
  hasSearch: boolean;
  onResetFilters: () => void;
}

export function EmptyState({
  language,
  filter,
  hasSearch,
  onResetFilters,
}: EmptyStateProps) {
  const t = TRANSLATIONS[language];

  let icon = <NotebookPen className="w-10 h-10 text-amber-600 dark:text-amber-400" />;
  let title = t.emptyTitle;
  let desc = t.emptyDesc;
  let showReset = false;

  if (filter === 'archived') {
    icon = <Archive className="w-10 h-10 text-stone-500 dark:text-stone-400" />;
    title = t.emptyArchivedTitle;
    desc = t.emptyArchivedDesc;
    showReset = true;
  } else if (hasSearch || filter !== 'all') {
    icon = <Search className="w-10 h-10 text-stone-500 dark:text-stone-400" />;
    title = t.emptyFilteredTitle;
    desc = t.emptyFilteredDesc;
    showReset = true;
  }

  return (
    <div className="max-w-md mx-auto text-center py-14 px-6 bg-white/70 dark:bg-[#232220] border border-dashed border-stone-300 dark:border-stone-700 rounded-3xl">
      <div className="w-20 h-20 rounded-3xl bg-amber-100/70 dark:bg-amber-500/15 mx-auto flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-stone-800 dark:text-stone-100 text-devanagari">{title}</h3>
      <p className="text-sm sm:text-base text-stone-500 dark:text-stone-400 mt-1.5 text-devanagari">{desc}</p>
      {showReset && (
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-5 px-5 min-h-[44px] rounded-2xl bg-stone-900 dark:bg-amber-400 hover:bg-stone-800 dark:hover:bg-amber-300 text-white dark:text-stone-900 text-sm font-semibold cursor-pointer"
        >
          {t.showAllNotes}
        </button>
      )}
    </div>
  );
}
