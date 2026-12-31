import type { Language, NoteCategory } from '../types';

export interface Translations {
  appName: string;
  appSubtitle: string;
  speechLang: string;
  langName: string;
  shortCode: string;

  // Views
  cardView: string;
  excelView: string;

  // Quick Add
  quickAddPlaceholder: string;
  titlePlaceholder: string;
  pointPlaceholder: string;
  amountPlaceholder: string;
  addPoint: string;
  save: string;
  close: string;
  cancel: string;
  checklistMode: string;
  bulletMode: string;
  colorLabel: string;
  categoryLabel: string;
  dateLabel: string;
  savedOffline: string;

  // Voice
  speak: string;
  listening: string;
  stopListening: string;
  voiceUnsupported: string;
  voiceDenied: string;
  voiceError: string;
  voiceHint: string;

  // Filters & Search
  searchPlaceholder: string;
  clearSearch: string;
  filterToday: string;
  filterAll: string;
  filterPending: string;
  filterDone: string;
  filterPinned: string;
  filterArchived: string;

  // Sections
  pinnedSection: string;
  otherSection: string;
  archivedSection: string;

  // Card actions
  pin: string;
  unpin: string;
  archive: string;
  unarchive: string;
  delete: string;
  edit: string;
  changeColor: string;
  done: string;
  pending: string;
  itemsDone: string; // e.g., "{done}/{total} पूर्ण"
  addInlinePlaceholder: string;
  noItems: string;

  // Dates
  today: string;
  yesterday: string;
  tomorrow: string;

  // Categories
  categories: Record<NoteCategory, string>;

  // Excel / Table View
  colDate: string;
  colCategory: string;
  colCard: string;
  colNote: string;
  colStatus: string;
  colAmount: string;
  colActions: string;
  addRow: string;
  exportExcel: string;
  exportCsv: string;
  importFile: string;
  backupRestore: string;
  exportJson: string;
  importJson: string;
  totalRows: string;
  excelHint: string;

  // Import/Export modal
  dataTitle: string;
  dataSubtitle: string;
  excelSectionTitle: string;
  excelSectionDesc: string;
  jsonSectionTitle: string;
  jsonSectionDesc: string;
  clearAllDemo: string;
  utf8Note: string;

  // Toasts
  toastSaved: string;
  toastDeleted: string;
  toastArchived: string;
  toastRestored: string;
  toastPinned: string;
  toastUnpinned: string;
  toastUndo: string;
  toastExportedExcel: string;
  toastExportedCsv: string;
  toastExportedJson: string;
  toastImported: string; // "{count}"
  toastImportError: string;
  toastBackupRestored: string;

  // Empty States
  emptyTitle: string;
  emptyDesc: string;
  emptyFilteredTitle: string;
  emptyFilteredDesc: string;
  emptyArchivedTitle: string;
  emptyArchivedDesc: string;
  showAllNotes: string;
  addFirstNote: string;

  // Delete confirmation
  confirmDeleteTitle: string;
  confirmClearAll: string;

  // First-time helper tip
  tipText: string;
  gotIt: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  mr: {
    appName: 'विरण्णा नोट्स',
    appSubtitle: 'रोजच्या नोंदी आणि यादी',
    speechLang: 'mr-IN',
    langName: 'मराठी',
    shortCode: 'मर',

    cardView: 'कार्ड्स',
    excelView: 'एक्सेल तक्ता',

    quickAddPlaceholder: 'नवीन नोंद लिहा किंवा बोला...',
    titlePlaceholder: 'शीर्षक (उदा. बाजार यादी)',
    pointPlaceholder: 'मुद्दा / काम लिहा...',
    amountPlaceholder: 'रक्कम / प्रमाण',
    addPoint: 'मुद्दा जोडा',
    save: 'जतन करा',
    close: 'बंद करा',
    cancel: 'रद्द करा',
    checklistMode: 'टिक यादी',
    bulletMode: 'मुद्दे',
    colorLabel: 'रंग निवडा',
    categoryLabel: 'प्रकार',
    dateLabel: 'तारीख',
    savedOffline: 'ऑफलाइन जतन होते',

    speak: 'बोला',
    listening: 'ऐकत आहे... बोला',
    stopListening: 'थांबवा',
    voiceUnsupported: 'या ब्राउझरमध्ये आवाज टायपिंग उपलब्ध नाही. कृपया Google Chrome वापरा.',
    voiceDenied: 'कृपया मायक्रोफोनची परवानगी द्या.',
    voiceError: 'आवाज ओळखता आला नाही. पुन्हा प्रयत्न करा.',
    voiceHint: 'माईक दाबून मराठीत बोला',

    searchPlaceholder: 'नोंद शोधा...',
    clearSearch: 'साफ करा',
    filterToday: 'आजचे',
    filterAll: 'सर्व',
    filterPending: 'बाकी',
    filterDone: 'पूर्ण',
    filterPinned: 'पिन केलेले',
    filterArchived: 'संग्रहित',

    pinnedSection: 'महत्त्वाचे (पिन केलेले)',
    otherSection: 'इतर नोंदी',
    archivedSection: 'संग्रहित नोंदी',

    pin: 'पिन करा',
    unpin: 'पिन काढा',
    archive: 'संग्रहात ठेवा',
    unarchive: 'बाहेर काढा',
    delete: 'काढून टाका',
    edit: 'बदला',
    changeColor: 'रंग बदला',
    done: 'पूर्ण',
    pending: 'बाकी',
    itemsDone: '{done}/{total} पूर्ण',
    addInlinePlaceholder: '+ नवीन मुद्दा...',
    noItems: 'मुद्दे नाहीत',

    today: 'आज',
    yesterday: 'काल',
    tomorrow: 'उद्या',

    categories: {
      home: 'घर',
      market: 'बाजार',
      work: 'काम / शेती',
      health: 'आरोग्य',
      bills: 'बिल / खर्च',
      other: 'इतर',
    },

    colDate: 'तारीख',
    colCategory: 'प्रकार',
    colCard: 'यादीचे नाव',
    colNote: 'नोंद / मुद्दा',
    colStatus: 'स्थिती',
    colAmount: 'रक्कम / प्रमाण',
    colActions: 'क्रिया',
    addRow: 'नवीन ओळ जोडा',
    exportExcel: 'एक्सेल डाउनलोड (.xlsx)',
    exportCsv: 'CSV डाउनलोड',
    importFile: 'फाइल आणा (.xlsx / .csv)',
    backupRestore: 'बॅकअप / एक्सेल',
    exportJson: 'संपूर्ण बॅकअप (.json)',
    importJson: 'बॅकअप परत आणा',
    totalRows: 'एकूण नोंदी',
    excelHint: 'कोणत्याही सेलवर क्लिक करून थेट बदल करा.',

    dataTitle: 'एक्सेल आणि बॅकअप',
    dataSubtitle: 'तुमच्या सर्व नोंदी फोन/कॉम्प्युटरमध्ये सुरक्षित ठेवा किंवा एक्सेलमध्ये उघडा.',
    excelSectionTitle: 'एक्सेल आणि CSV फाइल्स',
    excelSectionDesc: 'मराठी व हिन्दी अक्षरे Microsoft Excel मध्ये स्वच्छ दिसतात (UTF-8).',
    jsonSectionTitle: 'ऑफलाइन बॅकअप (JSON)',
    jsonSectionDesc: 'रंग, पिन आणि सर्व माहिती एका फाइलमध्ये जतन करा व कधीही परत आणा.',
    clearAllDemo: 'सर्व नोंदी साफ करा',
    utf8Note: 'मराठी, हिन्दी आणि इंग्रजीसाठी पूर्ण UTF-8 सपोर्ट.',

    toastSaved: 'नोंद जतन झाली!',
    toastDeleted: 'नोंद काढली',
    toastArchived: 'संग्रहात ठेवले',
    toastRestored: 'पुन्हा परत आणले',
    toastPinned: 'वर पिन केले',
    toastUnpinned: 'पिन काढले',
    toastUndo: 'परत आणा',
    toastExportedExcel: 'एक्सेल फाइल डाउनलोड झाली!',
    toastExportedCsv: 'CSV फाइल डाउनलोड झाली!',
    toastExportedJson: 'बॅकअप फाइल डाउनलोड झाली!',
    toastImported: '{count} नोंदी यशस्वीरित्या आल्या!',
    toastImportError: 'फाइल वाचता आली नाही. योग्य .xlsx किंवा .csv फाइल निवडा.',
    toastBackupRestored: 'बॅकअप परत आला! ({count} कार्ड्स)',

    emptyTitle: 'अजून कोणतीही नोंद नाही',
    emptyDesc: 'वरच्या बॉक्समध्ये लिहा किंवा माईक दाबून बोला आणि तुमची पहिली यादी बनवा.',
    emptyFilteredTitle: 'येथे काही सापडले नाही',
    emptyFilteredDesc: 'दुसरा फिल्टर निवडा किंवा शोध बदला.',
    emptyArchivedTitle: 'संग्रह रिकामा आहे',
    emptyArchivedDesc: 'जुन्या नोंदी लपवण्यासाठी त्यावर आर्काइव्ह चिन्ह दाबा.',
    showAllNotes: 'सर्व नोंदी दाखवा',
    addFirstNote: 'पहिली नोंद करा',

    confirmDeleteTitle: 'ही नोंद काढायची का?',
    confirmClearAll: 'सर्व नोंदी कायमच्या काढून टाकायच्या का? आधी बॅकअप घ्या.',

    tipText: 'सोपी टीप: लिहायचा कंटाळा आला तर 🎤 माईक दाबून बोला. सर्व नोंदी आपोआप सेव्ह होतात!',
    gotIt: 'समजले',
  },

  hi: {
    appName: 'विरण्णा नोट्स',
    appSubtitle: 'रोज़ के नोट्स और सूची',
    speechLang: 'hi-IN',
    langName: 'हिन्दी',
    shortCode: 'हिं',

    cardView: 'कार्ड्स',
    excelView: 'एक्सेल तालिका',

    quickAddPlaceholder: 'नया नोट लिखें या बोलें...',
    titlePlaceholder: 'शीर्षक (जैसे: बाज़ार सूची)',
    pointPlaceholder: 'काम / बात लिखें...',
    amountPlaceholder: 'रकम / मात्रा',
    addPoint: 'पंक्ति जोड़ें',
    save: 'सहेजें',
    close: 'बंद करें',
    cancel: 'रद्द करें',
    checklistMode: 'टिक सूची',
    bulletMode: 'बिंदु',
    colorLabel: 'रंग चुनें',
    categoryLabel: 'प्रकार',
    dateLabel: 'तारीख',
    savedOffline: 'ऑफ़लाइन सहेजा जाता है',

    speak: 'बोलें',
    listening: 'सुन रहा हूँ... बोलें',
    stopListening: 'रोकें',
    voiceUnsupported: 'इस ब्राउज़र में वॉइस टाइपिंग उपलब्ध नहीं है। कृपया Google Chrome उपयोग करें।',
    voiceDenied: 'कृपया माइक्रोफ़ोन की अनुमति दें।',
    voiceError: 'आवाज़ समझ नहीं आई। फिर से बोलें।',
    voiceHint: 'माइक दबाकर हिन्दी में बोलें',

    searchPlaceholder: 'नोट खोजें...',
    clearSearch: 'साफ़ करें',
    filterToday: 'आज के',
    filterAll: 'सभी',
    filterPending: 'बाकी',
    filterDone: 'पूरे',
    filterPinned: 'पिन किए',
    filterArchived: 'संग्रहित',

    pinnedSection: 'ज़रूरी (पिन किए हुए)',
    otherSection: 'अन्य नोट्स',
    archivedSection: 'संग्रहित नोट्स',

    pin: 'पिन करें',
    unpin: 'पिन हटाएँ',
    archive: 'संग्रह में रखें',
    unarchive: 'वापस लाएँ',
    delete: 'हटाएँ',
    edit: 'बदलें',
    changeColor: 'रंग बदलें',
    done: 'पूरा',
    pending: 'बाकी',
    itemsDone: '{done}/{total} पूरे',
    addInlinePlaceholder: '+ नई बात लिखें...',
    noItems: 'कोई बिंदु नहीं',

    today: 'आज',
    yesterday: 'कल (बीता)',
    tomorrow: 'कल (आने वाला)',

    categories: {
      home: 'घर',
      market: 'बाज़ार',
      work: 'काम / खेती',
      health: 'सेहत',
      bills: 'बिल / खर्च',
      other: 'अन्य',
    },

    colDate: 'तारीख',
    colCategory: 'प्रकार',
    colCard: 'सूची का नाम',
    colNote: 'नोट / बात',
    colStatus: 'स्थिति',
    colAmount: 'रकम / मात्रा',
    colActions: 'कार्य',
    addRow: 'नई पंक्ति जोड़ें',
    exportExcel: 'एक्सेल डाउनलोड (.xlsx)',
    exportCsv: 'CSV डाउनलोड',
    importFile: 'फ़ाइल लाएँ (.xlsx / .csv)',
    backupRestore: 'बैकअप / एक्सेल',
    exportJson: 'पूरा बैकअप (.json)',
    importJson: 'बैकअप वापस लाएँ',
    totalRows: 'कुल पंक्तियाँ',
    excelHint: 'किसी भी खाने पर क्लिक करके सीधे बदलें।',

    dataTitle: 'एक्सेल और बैकअप',
    dataSubtitle: 'अपने सभी नोट्स सुरक्षित रखें या Microsoft Excel में खोलें।',
    excelSectionTitle: 'एक्सेल और CSV फ़ाइलें',
    excelSectionDesc: 'हिन्दी व मराठी अक्षर Excel में साफ़ दिखते हैं (UTF-8)।',
    jsonSectionTitle: 'ऑफ़लाइन बैकअप (JSON)',
    jsonSectionDesc: 'रंग, पिन और सारी जानकारी एक फ़ाइल में सहेजें और कभी भी वापस लाएँ।',
    clearAllDemo: 'सभी नोट्स साफ़ करें',
    utf8Note: 'हिन्दी, मराठी और अंग्रेज़ी के लिए पूरा UTF-8 सपोर्ट।',

    toastSaved: 'नोट सहेजा गया!',
    toastDeleted: 'नोट हटाया गया',
    toastArchived: 'संग्रह में रखा गया',
    toastRestored: 'वापस लाया गया',
    toastPinned: 'ऊपर पिन किया गया',
    toastUnpinned: 'पिन हटाया गया',
    toastUndo: 'वापस लाएँ',
    toastExportedExcel: 'एक्सेल फ़ाइल डाउनलोड हुई!',
    toastExportedCsv: 'CSV फ़ाइल डाउनलोड हुई!',
    toastExportedJson: 'बैकअप फ़ाइल डाउनलोड हुई!',
    toastImported: '{count} नोट्स जुड़ गए!',
    toastImportError: 'फ़ाइल नहीं पढ़ी जा सकी। सही .xlsx या .csv चुनें।',
    toastBackupRestored: 'बैकअप वापस आ गया! ({count} कार्ड्स)',

    emptyTitle: 'अभी कोई नोट नहीं है',
    emptyDesc: 'ऊपर के बॉक्स में लिखें या माइक दबाकर बोलें और अपनी पहली सूची बनाएँ।',
    emptyFilteredTitle: 'यहाँ कुछ नहीं मिला',
    emptyFilteredDesc: 'दूसरा फ़िल्टर चुनें या खोज बदलें।',
    emptyArchivedTitle: 'संग्रह खाली है',
    emptyArchivedDesc: 'पुराने नोट्स छुपाने के लिए आर्काइव बटन दबाएँ।',
    showAllNotes: 'सभी नोट्स देखें',
    addFirstNote: 'पहला नोट बनाएँ',

    confirmDeleteTitle: 'क्या यह नोट हटाएँ?',
    confirmClearAll: 'क्या सभी नोट्स हमेशा के लिए हटाएँ? पहले बैकअप लें।',

    tipText: 'आसान सुझाव: टाइप करने के बजाय 🎤 माइक दबाकर बोलें। सब कुछ अपने आप सेव होता है!',
    gotIt: 'समझ गया',
  },

  en: {
    appName: 'Viranna Notes',
    appSubtitle: 'Simple notes & checklists',
    speechLang: 'en-US',
    langName: 'English',
    shortCode: 'EN',

    cardView: 'Cards',
    excelView: 'Excel Table',

    quickAddPlaceholder: 'Write or speak a note...',
    titlePlaceholder: 'Title (e.g. Market list)',
    pointPlaceholder: 'Add a point or task...',
    amountPlaceholder: 'Amount / Qty',
    addPoint: 'Add point',
    save: 'Save',
    close: 'Close',
    cancel: 'Cancel',
    checklistMode: 'Checklist',
    bulletMode: 'Bullets',
    colorLabel: 'Pick color',
    categoryLabel: 'Category',
    dateLabel: 'Date',
    savedOffline: 'Auto-saved offline',

    speak: 'Speak',
    listening: 'Listening... speak now',
    stopListening: 'Stop',
    voiceUnsupported: 'Voice typing is not supported in this browser. Please try Google Chrome.',
    voiceDenied: 'Please allow microphone access to use voice typing.',
    voiceError: 'Could not catch that. Please try speaking again.',
    voiceHint: 'Tap mic and speak in English',

    searchPlaceholder: 'Search notes...',
    clearSearch: 'Clear',
    filterToday: 'Today',
    filterAll: 'All',
    filterPending: 'Pending',
    filterDone: 'Done',
    filterPinned: 'Pinned',
    filterArchived: 'Archived',

    pinnedSection: 'Pinned',
    otherSection: 'Others',
    archivedSection: 'Archived',

    pin: 'Pin',
    unpin: 'Unpin',
    archive: 'Archive',
    unarchive: 'Unarchive',
    delete: 'Delete',
    edit: 'Edit',
    changeColor: 'Color',
    done: 'Done',
    pending: 'Pending',
    itemsDone: '{done}/{total} done',
    addInlinePlaceholder: '+ Add item...',
    noItems: 'No items yet',

    today: 'Today',
    yesterday: 'Yesterday',
    tomorrow: 'Tomorrow',

    categories: {
      home: 'Home',
      market: 'Market',
      work: 'Work',
      health: 'Health',
      bills: 'Bills',
      other: 'Other',
    },

    colDate: 'Date',
    colCategory: 'Category',
    colCard: 'Card Title',
    colNote: 'Point / Note',
    colStatus: 'Status',
    colAmount: 'Amount / Qty',
    colActions: 'Actions',
    addRow: 'Add Row',
    exportExcel: 'Download Excel (.xlsx)',
    exportCsv: 'Download CSV',
    importFile: 'Import (.xlsx / .csv)',
    backupRestore: 'Excel / Backup',
    exportJson: 'Download Backup (.json)',
    importJson: 'Restore Backup',
    totalRows: 'Total rows',
    excelHint: 'Tap any cell to edit directly.',

    dataTitle: 'Excel & Backup',
    dataSubtitle: 'Keep your notes safe offline or open them in Microsoft Excel.',
    excelSectionTitle: 'Excel & CSV Files',
    excelSectionDesc: 'UTF-8 supported so Marathi, Hindi, and English look crisp in Excel.',
    jsonSectionTitle: 'Offline Backup (JSON)',
    jsonSectionDesc: 'Save colors, pins, and all cards in one file to restore anytime.',
    clearAllDemo: 'Clear all notes',
    utf8Note: 'Full UTF-8 support for Marathi, Hindi & English.',

    toastSaved: 'Note saved!',
    toastDeleted: 'Note deleted',
    toastArchived: 'Moved to Archive',
    toastRestored: 'Restored',
    toastPinned: 'Pinned to top',
    toastUnpinned: 'Unpinned',
    toastUndo: 'Undo',
    toastExportedExcel: 'Excel file downloaded!',
    toastExportedCsv: 'CSV file downloaded!',
    toastExportedJson: 'Backup file downloaded!',
    toastImported: 'Imported {count} items!',
    toastImportError: 'Could not read file. Please pick a valid .xlsx or .csv file.',
    toastBackupRestored: 'Backup restored! ({count} cards)',

    emptyTitle: 'No notes yet',
    emptyDesc: 'Type in the bar above or tap the mic button to speak your first daily list.',
    emptyFilteredTitle: 'Nothing matches here',
    emptyFilteredDesc: 'Try a different filter or clear your search.',
    emptyArchivedTitle: 'Archive is empty',
    emptyArchivedDesc: 'Archive older notes to keep your main screen tidy.',
    showAllNotes: 'Show all notes',
    addFirstNote: 'Add first note',

    confirmDeleteTitle: 'Delete this note?',
    confirmClearAll: 'Delete all notes permanently? Export a backup first.',

    tipText: 'Easy tip: Tap the 🎤 mic button to speak instead of typing. Everything saves automatically!',
    gotIt: 'Got it',
  },
};

export const LANGUAGE_LIST: Array<{ code: Language; nativeName: string; badge: string }> = [
  { code: 'mr', nativeName: 'मराठी', badge: 'IN' },
  { code: 'hi', nativeName: 'हिन्दी', badge: 'IN' },
  { code: 'en', nativeName: 'English', badge: 'EN' },
];
