import {
  AccentSwatch,
  AndroidAppConfig,
  HabitItem,
  LedgerEntry,
  TemplateMeta,
} from '../types/appConfig';

export const ACCENT_SWATCHES: AccentSwatch[] = [
  {
    id: 'teal',
    labelBn: 'পান্না সবুজ',
    labelEn: 'Emerald Teal',
    hex: '#0F766E',
    darkHex: '#14B8A6',
    softBg: '#F0FDFA',
  },
  {
    id: 'indigo',
    labelBn: 'গভীর নীল',
    labelEn: 'Deep Indigo',
    hex: '#3730A3',
    darkHex: '#818CF8',
    softBg: '#EEF2FF',
  },
  {
    id: 'cobalt',
    labelBn: 'আকাশী নীল',
    labelEn: 'Cobalt Blue',
    hex: '#1D4ED8',
    darkHex: '#60A5FA',
    softBg: '#EFF6FF',
  },
  {
    id: 'terracotta',
    labelBn: 'পোড়ামাটি',
    labelEn: 'Warm Terracotta',
    hex: '#C2410C',
    darkHex: '#FB923C',
    softBg: '#FFF7ED',
  },
  {
    id: 'graphite',
    labelBn: 'গ্রাফাইট',
    labelEn: 'Charcoal',
    hex: '#18181B',
    darkHex: '#A1A1AA',
    softBg: '#F4F4F5',
  },
];

export const APP_TEMPLATES: TemplateMeta[] = [
  {
    id: 'ledger',
    titleBn: 'হিসাব ও নোটবুক',
    titleEn: 'Quick Ledger',
    subtitleBn: 'আয়-ব্যয় ও নোট রাখার সিঙ্গেল পেজ অফলাইন অ্যাপ',
    subtitleEn: 'Offline single-page income, expense, and note tracker',
    metaBn: 'অফলাইন · LocalStorage',
    metaEn: 'Offline · LocalStorage',
  },
  {
    id: 'habit',
    titleBn: 'দৈনিক অভ্যাস ও কাউন্টার',
    titleEn: 'Habit & Counter',
    subtitleBn: 'লক্ষ্য পূরণের রিং, কাউন্টার ও দৈনিক চেকলিস্ট',
    subtitleEn: 'Daily progress ring, tap counter, and habit checklist',
    metaBn: 'অফলাইন · হ্যাপটিক সাপোর্ট',
    metaEn: 'Offline · Haptic Ready',
  },
  {
    id: 'webview',
    titleBn: 'ওয়েবসাইট টু অ্যাপ',
    titleEn: 'WebView Portal',
    subtitleBn: 'যেকোনো ওয়েব লিঙ্ককে সরাসরি অ্যান্ড্রয়েড APK বানান',
    subtitleEn: 'Wrap any web URL into a single-page Android APK',
    metaBn: 'অনলাইন · নেটিভ ব্যাক নেভিগেশন',
    metaEn: 'Online · Native Back Nav',
  },
];

export const DEFAULT_APP_CONFIG: AndroidAppConfig = {
  appName: 'আমার হিসাব',
  appSubtitle: 'দৈনিক আয়-ব্যয়ের সহজ খাতা',
  packageName: 'com.somdev.amarhisab',
  versionName: '1.0.0',
  versionCode: 1,
  minSdk: 24,
  targetSdk: 34,
  accentColor: '#0F766E',
  iconInitials: 'আহ',
  darkMode: false,
  template: 'ledger',
  webviewUrl: 'https://example.com',
  signingMode: 'debug',
  permissions: {
    internet: true,
    networkState: true,
    vibrate: true,
  },
  triggerOnPush: true,
  triggerOnTag: true,
  currencySymbol: '৳',
  dailyGoal: 100,
};

export const INITIAL_LEDGER_ENTRIES: LedgerEntry[] = [
  {
    id: 'l-1',
    title: 'মাসিক বেতন জমা',
    amount: 28000,
    type: 'income',
    date: 'আজ',
  },
  {
    id: 'l-2',
    title: 'বাজার ও সবজি',
    amount: 1450,
    type: 'expense',
    date: 'আজ',
  },
  {
    id: 'l-3',
    title: 'ইন্টারনেট বিল',
    amount: 800,
    type: 'expense',
    date: 'গতকাল',
  },
  {
    id: 'l-4',
    title: 'ফ্রিল্যান্স ডিজাইন',
    amount: 4500,
    type: 'income',
    date: 'গতকাল',
  },
];

export const INITIAL_HABITS: HabitItem[] = [
  { id: 'h-1', title: 'সকালে ২০ মিনিট হাঁটা', completed: true, streak: 7 },
  { id: 'h-2', title: '৮ গ্লাস পানি পান', completed: true, streak: 12 },
  { id: 'h-3', title: '৩০ মিনিট বই পড়া', completed: false, streak: 4 },
  { id: 'h-4', title: 'রাতের হিসাব মেলানো', completed: false, streak: 3 },
];

export const getAccentSwatch = (hex: string): AccentSwatch => {
  return (
    ACCENT_SWATCHES.find((s) => s.hex.toLowerCase() === hex.toLowerCase()) ||
    ACCENT_SWATCHES[0]
  );
};

export const isValidPackageName = (pkg: string): boolean => {
  return /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*){1,5}$/.test(pkg.trim());
};

export const sanitizeRepoSlug = (name: string): string => {
  const cleaned = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'my-android-single-page-app';
};
