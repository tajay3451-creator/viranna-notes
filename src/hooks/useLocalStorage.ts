import { useEffect, useState } from 'react';
import type { Language, NoteCard } from '../types';
import { getSampleNotes } from '../data/sampleNotes';

const NOTES_STORAGE_KEY = 'daily_notes_app_notes_v1';
const LANG_STORAGE_KEY = 'daily_notes_app_lang_v1';
const TIP_STORAGE_KEY = 'daily_notes_app_tip_dismissed_v1';

export function useNotesStorage() {
  const [notes, setNotes] = useState<NoteCard[]>(() => {
    try {
      const saved = localStorage.getItem(NOTES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore corrupted storage and fall back to starter notes
    }
    return getSampleNotes();
  });

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // storage quota exceeded or disabled
    }
  }, [notes]);

  return [notes, setNotes] as const;
}

export function useLanguageStorage() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'mr' || saved === 'hi' || saved === 'en') {
        return saved;
      }
    } catch {
      // default Marathi
    }
    return 'mr';
  });

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
      document.documentElement.lang = language;
    } catch {
      // ignore
    }
  }, [language]);

  return [language, setLanguage] as const;
}

export function useTipDismissed() {
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(TIP_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(TIP_STORAGE_KEY, 'true');
    } catch {
      // ignore
    }
  };

  return [dismissed, dismiss] as const;
}
