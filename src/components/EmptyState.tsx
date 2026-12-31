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

  let icon = <NotebookPen className="w-10 h-10 text-amber-600" />;
  let title = t.emptyTitle;
  let desc = t.emptyDesc;
  let showReset = false;

  if (filter === 'archived') {
    icon = <Archive className="w-10 h-10 text-stone-500" />;
    title = t.emptyArchivedTitle;
    desc = t.emptyArchivedDesc;
    showReset = true;
  } else if (hasSearch || filter !== 'all') {
    icon = <Search className="w-10 h-10 text-stone-500" />;
    title = t.emptyFilteredTitle;
    desc = t.emptyFilteredDesc;
    showReset = true;
  }

  return (
    <div className="max-w-md mx-auto text-center py-14 px-6 bg-white/70 border border-dashed border-stone-300 rounded-3xl">
      <div className="w-20 h-20 rounded-3xl bg-amber-100/70 mx-auto flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-stone-800 text-devanagari">{title}</h3>
      <p className="text-sm sm:text-base text-stone-500 mt-1.5 text-devanagari">{desc}</p>
      {showReset && (
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-5 px-5 min-h-[44px] rounded-2xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-semibold cursor-pointer"
        >
          {t.showAllNotes}
        </button>
      )}
    </div>
  );
}
