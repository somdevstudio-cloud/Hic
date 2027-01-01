import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Code2,
  Download,
  SlidersHorizontal,
  Smartphone,
} from 'lucide-react';
import { AndroidAppConfig, UiLanguage } from './types/appConfig';
import { DEFAULT_APP_CONFIG, isValidPackageName } from './data/presets';
import {
  downloadProjectZip,
  generateAndroidProject,
} from './utils/androidProjectGenerator';
import AndroidPhonePreview from './components/AndroidPhonePreview';
import ConfiguratorPanel from './components/ConfiguratorPanel';
import CodeExplorer from './components/CodeExplorer';
import ActionsGuide from './components/ActionsGuide';

type WorkspaceTab = 'design' | 'code' | 'guide' | 'preview';

const CONFIG_STORAGE_KEY = 'droidaction_config_v1';
const LANG_STORAGE_KEY = 'droidaction_lang_v1';

export default function App() {
  const [config, setConfig] = useState<AndroidAppConfig>(() => {
    try {
      const saved = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_APP_CONFIG, ...(JSON.parse(saved) as Partial<AndroidAppConfig>) };
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_APP_CONFIG;
  });

  const [lang, setLang] = useState<UiLanguage>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'en' || saved === 'bn') return saved;
    } catch {
      // Ignore storage errors
    }
    return 'bn';
  });

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('design');
  const [downloading, setDownloading] = useState(false);
  const [downloadMessage, setDownloadMessage] = useState<string | null>(null);

  const isBn = lang === 'bn';

  useEffect(() => {
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage errors
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  const generatedFiles = useMemo(() => generateAndroidProject(config), [config]);

  const handleDownloadZip = async () => {
    if (!isValidPackageName(config.packageName)) {
      setActiveTab('design');
      setDownloadMessage(
        isBn
          ? 'প্রথমে সঠিক Package Name দিন (যেমন com.name.app)'
          : 'Please enter a valid Package Name first.'
      );
      window.setTimeout(() => setDownloadMessage(null), 2800);
      return;
    }

    setDownloading(true);
    try {
      const fileName = await downloadProjectZip(config, generatedFiles);
      setDownloadMessage(
        isBn ? `ডাউনলোড সম্পন্ন: ${fileName}` : `Downloaded: ${fileName}`
      );
      window.setTimeout(() => setDownloadMessage(null), 3200);
    } finally {
      setDownloading(false);
    }
  };

  const handleResetConfig = () => {
    setConfig(DEFAULT_APP_CONFIG);
  };

  const navItems: {
    id: WorkspaceTab;
    labelBn: string;
    labelEn: string;
    icon: typeof SlidersHorizontal;
  }[] = [
    { id: 'design', labelBn: 'ডিজাইন', labelEn: 'Design', icon: SlidersHorizontal },
    { id: 'code', labelBn: 'সোর্স কোড', labelEn: 'Code', icon: Code2 },
    { id: 'guide', labelBn: 'গাইড', labelEn: 'Guide', icon: BookOpen },
    { id: 'preview', labelBn: 'প্রিভিউ', labelEn: 'Preview', icon: Smartphone },
  ];

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-slate-900 pb-16 md:pb-12">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('design');
            }}
            className="text-[19px] font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            DroidAction
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-[14px] font-medium"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`border-b-2 py-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-teal-700 text-slate-900'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {isBn ? item.labelBn : item.labelEn}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={downloading}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-[13px] font-semibold text-white hover:bg-teal-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>
                {downloading
                  ? isBn
                    ? 'তৈরি হচ্ছে...'
                    : 'Packing...'
                  : isBn
                    ? 'ZIP ডাউনলোড'
                    : 'Download ZIP'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main id="top" className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
        {/* Clean Editorial Intro & Language Switch */}
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h1 className="text-[clamp(1.65rem,3vw,2.25rem)] font-bold leading-tight tracking-tight text-slate-900 [text-wrap:balance]">
              {isBn
                ? 'সিঙ্গেল পেজ অ্যান্ড্রয়েড অ্যাপ ও GitHub Actions স্টুডিও'
                : 'Single-Page Android App & GitHub Actions Studio'}
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
              {isBn
                ? 'আপনার অ্যাপ সাজান, লাইভ ফোনে চালিয়ে দেখুন এবং সরাসরি GitHub Actions দিয়ে APK বিল্ড করার সম্পূর্ণ প্রোজেক্ট ডাউনলোড করুন।'
                : 'Configure your app, test it interactively in the live phone preview, and download a ready-to-build Kotlin project with GitHub Actions.'}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[12.5px] text-slate-500">
              <span className="tabular-nums">
                {isBn
                  ? `${generatedFiles.length}টি ফাইল`
                  : `${generatedFiles.length} files`}
              </span>
              <span aria-hidden="true">·</span>
              <span>Kotlin + Gradle 8.9</span>
              <span aria-hidden="true">·</span>
              <span>JDK 17</span>
              <span aria-hidden="true">·</span>
              <span>
                {config.signingMode === 'release'
                  ? 'Signed Release APK'
                  : 'Debug APK'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div
              className="inline-flex rounded-lg bg-slate-200/75 p-1"
              role="group"
              aria-label="Language"
            >
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`rounded-md px-3 py-1.5 text-[12.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  lang === 'bn'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-md px-3 py-1.5 text-[12.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  lang === 'en'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>

        {/* Download feedback banner */}
        {downloadMessage && (
          <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-[13.5px] font-medium text-teal-900">
            <Check className="h-4 w-4 shrink-0 text-teal-700" />
            <span>{downloadMessage}</span>
          </div>
        )}

        {/* Active View */}
        {activeTab === 'design' && (
          <div className="grid items-start gap-10 lg:grid-cols-[1fr_360px]">
            <div className="min-w-0">
              <ConfiguratorPanel
                config={config}
                lang={lang}
                onChange={setConfig}
                onReset={handleResetConfig}
              />
            </div>

            <aside className="lg:sticky lg:top-20">
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="text-[13px] font-semibold text-slate-700">
                  {isBn ? 'লাইভ অ্যান্ড্রয়েড প্রিভিউ' : 'Live Android Preview'}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('code')}
                  className="text-[12.5px] font-medium text-teal-700 hover:underline cursor-pointer"
                >
                  {isBn ? 'কোড দেখুন' : 'Inspect code'}
                </button>
              </div>
              <AndroidPhonePreview config={config} lang={lang} />
            </aside>
          </div>
        )}

        {activeTab === 'code' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[13.5px] text-slate-600">
                {isBn
                  ? 'নিচের প্রতিটি ফাইল সরাসরি আপনার সেটিংস অনুযায়ী তৈরি হয়েছে। পুরো প্রোজেক্ট ডাউনলোড করে GitHub-এ পুশ করলেই APK বিল্ড হবে।'
                  : 'Every file below is generated dynamically from your settings and ready to push straight to GitHub.'}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('guide')}
                className="text-[13px] font-medium text-teal-700 hover:underline whitespace-nowrap cursor-pointer"
              >
                {isBn ? 'বিল্ড গাইড পড়ুন →' : 'Read build guide →'}
              </button>
            </div>
            <CodeExplorer files={generatedFiles} lang={lang} />
          </div>
        )}

        {activeTab === 'guide' && (
          <ActionsGuide
            config={config}
            lang={lang}
            onDownloadZip={handleDownloadZip}
          />
        )}

        {activeTab === 'preview' && (
          <div className="flex flex-col items-center py-4">
            <AndroidPhonePreview config={config} lang={lang} />
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleDownloadZip}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-teal-800 transition-colors cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>{isBn ? 'সম্পূর্ণ প্রোজেক্ট ZIP' : 'Download Project ZIP'}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('code')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-[14px] font-medium text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Code2 className="h-4 w-4" />
                <span>{isBn ? 'সোর্স কোড দেখুন' : 'View Source Code'}</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Tab Navigation (stays well under 15% sticky height cap) */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed right-0 bottom-0 left-0 z-30 grid h-14 grid-cols-4 border-t border-slate-200 bg-white/95 backdrop-blur-sm md:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium cursor-pointer ${
                active ? 'text-teal-700' : 'text-slate-500'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="truncate">{isBn ? item.labelBn : item.labelEn}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
