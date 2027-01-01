export type AppTemplateId = 'ledger' | 'habit' | 'webview';

export type UiLanguage = 'bn' | 'en';

export type BuildSigningMode = 'debug' | 'release';

export interface AndroidPermissions {
  internet: boolean;
  networkState: boolean;
  vibrate: boolean;
}

export interface AndroidAppConfig {
  appName: string;
  appSubtitle: string;
  packageName: string;
  versionName: string;
  versionCode: number;
  minSdk: number;
  targetSdk: number;
  accentColor: string;
  iconInitials: string;
  darkMode: boolean;
  template: AppTemplateId;
  webviewUrl: string;
  signingMode: BuildSigningMode;
  permissions: AndroidPermissions;
  triggerOnPush: boolean;
  triggerOnTag: boolean;
  currencySymbol: string;
  dailyGoal: number;
}

export interface AccentSwatch {
  id: string;
  labelBn: string;
  labelEn: string;
  hex: string;
  darkHex: string;
  softBg: string;
}

export interface TemplateMeta {
  id: AppTemplateId;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  subtitleEn: string;
  metaBn: string;
  metaEn: string;
}

export interface GeneratedFile {
  path: string;
  language: 'yaml' | 'kotlin' | 'xml' | 'html' | 'gradle' | 'properties' | 'markdown' | 'text';
  content: string;
  group: 'workflow' | 'android' | 'ui' | 'gradle' | 'docs';
}

export interface LedgerEntry {
  id: string;
  title: string;
  amount: number;
  type: 'income' | 'expense';
  date: string;
}

export interface HabitItem {
  id: string;
  title: string;
  completed: boolean;
  streak: number;
}
