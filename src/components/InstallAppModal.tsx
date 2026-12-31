import { Download, MoreVertical, Share, Smartphone, X } from 'lucide-react';
import type { Language } from '../types';

const APK_DOWNLOAD_URL =
  'https://github.com/tajay3451-creator/viranna-notes/releases/latest/download/viranna-notes.apk';

interface InstallAppModalProps {
  language: Language;
  canPrompt: boolean;
  isIos: boolean;
  onPromptInstall: () => void;
  onClose: () => void;
}

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    installNow: string;
    downloadApk: string;
    apkHint: string;
    androidStepsTitle: string;
    androidStep1: string;
    androidStep2: string;
    iosStepsTitle: string;
    iosStep1: string;
    iosStep2: string;
    close: string;
  }
> = {
  mr: {
    title: 'विरण्णा नोट्स डाउनलोड करा',
    subtitle: 'मोबाईलवर एकदा इन्स्टॉल करा आणि इंटरनेटशिवाय ऑफलाइन वापरा.',
    installNow: 'ॲप इन्स्टॉल करा (१ क्लिक)',
    downloadApk: 'Android APK डाउनलोड करा',
    apkHint: 'फक्त Android फोनसाठी — फाइल उघडून Install दाबा.',
    androidStepsTitle: 'Chrome / Edge मध्ये इन्स्टॉल',
    androidStep1: 'वर उजवीकडील ⋮ (तीन ठिपके) मेनू दाबा.',
    androidStep2: '"Install app" किंवा "Add to Home screen" निवडा.',
    iosStepsTitle: 'iPhone (Safari) मध्ये इन्स्टॉल',
    iosStep1: 'खालील Share आयकॉन दाबा.',
    iosStep2: '"Add to Home Screen" निवडा.',
    close: 'बंद करा',
  },
  hi: {
    title: 'विरण्णा नोट्स डाउनलोड करें',
    subtitle: 'मोबाइल में एक बार इंस्टॉल करें और बिना इंटरनेट ऑफ़लाइन चलाएँ।',
    installNow: 'ऐप इंस्टॉल करें (1 क्लिक)',
    downloadApk: 'Android APK डाउनलोड करें',
    apkHint: 'Android फ़ोन के लिए — फ़ाइल खोलकर Install दबाएँ।',
    androidStepsTitle: 'Chrome / Edge से इंस्टॉल',
    androidStep1: 'ऊपर दाईं ओर ⋮ (तीन बिंदु) मेनू दबाएँ।',
    androidStep2: '"Install app" या "Add to Home screen" चुनें।',
    iosStepsTitle: 'iPhone (Safari) से इंस्टॉल',
    iosStep1: 'नीचे Share आइकन दबाएँ।',
    iosStep2: '"Add to Home Screen" चुनें।',
    close: 'बंद करें',
  },
  en: {
    title: 'Download Viranna Notes',
    subtitle: 'Install once on your phone or computer and use it offline anytime.',
    installNow: 'Install App (1 tap)',
    downloadApk: 'Download Android APK',
    apkHint: 'For Android phones — open the downloaded file and tap Install.',
    androidStepsTitle: 'Install from Chrome / Edge',
    androidStep1: 'Tap the ⋮ (menu) icon at the top right.',
    androidStep2: 'Choose "Install app" or "Add to Home screen".',
    iosStepsTitle: 'Install on iPhone (Safari)',
    iosStep1: 'Tap the Share icon at the bottom.',
    iosStep2: 'Choose "Add to Home Screen".',
    close: 'Close',
  },
};

export function InstallAppModal({
  language,
  canPrompt,
  isIos,
  onPromptInstall,
  onClose,
}: InstallAppModalProps) {
  const c = COPY[language];

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={c.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-[#FAF9F6] dark:bg-[#1E1D1B] rounded-3xl border border-stone-200 dark:border-stone-700 shadow-2xl overflow-hidden animate-fade-up">
        <div className="px-5 py-4 bg-white dark:bg-[#252422] border-b border-stone-200 dark:border-stone-700 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="./icon-192.png"
              alt="विरण्णा नोट्स"
              className="w-12 h-12 rounded-2xl shadow-sm border border-amber-500/20 shrink-0"
            />
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-stone-900 dark:text-stone-50 text-devanagari leading-tight">
                {c.title}
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-0.5 leading-snug">
                {c.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={c.close}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-stone-500 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-700 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-3.5">
          {canPrompt && (
            <button
              id="modal-install-pwa-btn"
              type="button"
              onClick={onPromptInstall}
              className="w-full flex items-center justify-center gap-2 px-4 min-h-[50px] rounded-2xl bg-amber-400 hover:bg-amber-500 text-stone-900 font-bold text-base shadow-sm cursor-pointer transition-colors"
            >
              <Smartphone className="w-5 h-5 shrink-0" />
              <span className="text-devanagari">{c.installNow}</span>
            </button>
          )}

          <div className="bg-white dark:bg-[#252422] rounded-2xl border border-emerald-200 dark:border-emerald-700/50 p-3.5 space-y-2">
            <a
              id="download-apk-link"
              href={APK_DOWNLOAD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 px-4 min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-base shadow-xs transition-colors"
            >
              <Download className="w-5 h-5 shrink-0" />
              <span className="text-devanagari">{c.downloadApk}</span>
            </a>
            <p className="text-xs text-stone-500 dark:text-stone-400 text-center">{c.apkHint}</p>
          </div>

          <div className="bg-white dark:bg-[#252422] rounded-2xl border border-stone-200 dark:border-stone-700 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-stone-800 dark:text-stone-100">
              {isIos ? (
                <Share className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              ) : (
                <MoreVertical className="w-4 h-4 text-stone-600 dark:text-stone-300 shrink-0" />
              )}
              <span className="text-devanagari">
                {isIos ? c.iosStepsTitle : c.androidStepsTitle}
              </span>
            </div>
            <ol className="text-sm text-stone-600 dark:text-stone-300 space-y-1 list-decimal list-inside pl-1 text-devanagari">
              <li>{isIos ? c.iosStep1 : c.androidStep1}</li>
              <li>{isIos ? c.iosStep2 : c.androidStep2}</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
