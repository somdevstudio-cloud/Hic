import { Check, RotateCcw } from 'lucide-react';
import {
  AndroidAppConfig,
  AppTemplateId,
  UiLanguage,
} from '../types/appConfig';
import {
  ACCENT_SWATCHES,
  APP_TEMPLATES,
  isValidPackageName,
} from '../data/presets';

interface ConfiguratorPanelProps {
  config: AndroidAppConfig;
  lang: UiLanguage;
  onChange: (next: AndroidAppConfig) => void;
  onReset: () => void;
}

export default function ConfiguratorPanel({
  config,
  lang,
  onChange,
  onReset,
}: ConfiguratorPanelProps) {
  const isBn = lang === 'bn';
  const pkgValid = isValidPackageName(config.packageName);

  const update = <K extends keyof AndroidAppConfig>(
    key: K,
    value: AndroidAppConfig[K]
  ) => {
    onChange({ ...config, [key]: value });
  };

  const handleTemplateSelect = (id: AppTemplateId) => {
    const presetSubtitles: Record<AppTemplateId, string> = isBn
      ? {
          ledger: 'দৈনিক আয়-ব্যয়ের সহজ খাতা',
          habit: 'দৈনিক লক্ষ্য ও অভ্যাসের ট্র্যাকার',
          webview: 'ওয়েবসাইট সিঙ্গেল পেজ অ্যাপ',
        }
      : {
          ledger: 'Simple offline income & expense log',
          habit: 'Daily goal counter & habit checklist',
          webview: 'Fullscreen native WebView app',
        };
    onChange({
      ...config,
      template: id,
      appSubtitle: presetSubtitles[id],
    });
  };

  return (
    <div className="space-y-8">
      {/* 01. Template Selection */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-[17px] font-semibold text-slate-900">
              {isBn ? '01. অ্যাপের ধরন বেছে নিন' : '01. Choose App Template'}
            </h2>
            <p className="text-[13px] text-slate-500">
              {isBn
                ? 'তিনটি টেমপ্লেটই সম্পূর্ণ সিঙ্গেল পেজ এবং অফলাইন/রিসোর্স প্রস্তুত।'
                : 'Each template compiles as a single-activity Android APK.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12px] font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{isBn ? 'রিসেট' : 'Reset'}</span>
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {APP_TEMPLATES.map((tpl) => {
            const active = config.template === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleTemplateSelect(tpl.id)}
                className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-teal-700 bg-teal-50/40'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-[14px] font-semibold text-slate-900">
                    {isBn ? tpl.titleBn : tpl.titleEn}
                  </span>
                  {active && (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-700 text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-600">
                  {isBn ? tpl.subtitleBn : tpl.subtitleEn}
                </p>
                <span className="mt-3 text-[11.5px] text-slate-500">
                  {isBn ? tpl.metaBn : tpl.metaEn}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <hr className="border-slate-200" />

      {/* 02. App Identity */}
      <section className="space-y-4">
        <div>
          <h2 className="text-[17px] font-semibold text-slate-900">
            {isBn ? '02. অ্যাপের পরিচয় ও সেটিংস' : '02. App Identity & Configuration'}
          </h2>
          <p className="text-[13px] text-slate-500">
            {isBn
              ? 'পরিবর্তনগুলো সাথে সাথে ডানপাশের প্রিভিউ এবং সোর্স কোডে আপডেট হবে।'
              : 'Changes sync instantaneously with the preview and generated Kotlin code.'}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-[13px] font-medium text-slate-700">
              {isBn ? 'অ্যাপের নাম' : 'App Name'}
            </span>
            <input
              type="text"
              value={config.appName}
              onChange={(e) => update('appName', e.target.value)}
              placeholder="আমার হিসাব"
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-900 focus:border-teal-700"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-[13px] font-medium text-slate-700">
              {isBn ? 'আইকনের অক্ষর (১–২টি)' : 'Icon Initials (1–2 chars)'}
            </span>
            <input
              type="text"
              maxLength={2}
              value={config.iconInitials}
              onChange={(e) => update('iconInitials', e.target.value)}
              placeholder="আহ"
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-900 focus:border-teal-700"
            />
          </label>

          <label className="block space-y-1.5 sm:col-span-2">
            <span className="text-[13px] font-medium text-slate-700">
              {isBn ? 'হেডার সাবটাইটেল' : 'Header Subtitle'}
            </span>
            <input
              type="text"
              value={config.appSubtitle}
              onChange={(e) => update('appSubtitle', e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-900 focus:border-teal-700"
            />
          </label>

          <label className="block space-y-1.5 sm:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-slate-700">
                {isBn ? 'Package Name (Application ID)' : 'Package Name (Application ID)'}
              </span>
              {!pkgValid && (
                <span className="text-[12px] font-medium text-rose-600">
                  {isBn
                    ? 'ছোট হাতের অক্ষর ও ডট ব্যবহার করুন (যেমন com.name.app)'
                    : 'Use lowercase dotted format (e.g. com.name.app)'}
                </span>
              )}
            </div>
            <input
              type="text"
              value={config.packageName}
              onChange={(e) => update('packageName', e.target.value.trim())}
              placeholder="com.somdev.amarhisab"
              className={`w-full rounded-lg border bg-white px-3.5 py-2.5 font-mono text-[13.5px] text-slate-900 ${
                pkgValid ? 'border-slate-200 focus:border-teal-700' : 'border-rose-400'
              }`}
            />
          </label>

          {config.template === 'webview' && (
            <label className="block space-y-1.5 sm:col-span-2">
              <span className="text-[13px] font-medium text-slate-700">
                {isBn ? 'ওয়েবসাইট URL (https://)' : 'Website URL (https://)'}
              </span>
              <input
                type="url"
                value={config.webviewUrl}
                onChange={(e) => update('webviewUrl', e.target.value)}
                placeholder="https://example.com"
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-[13.5px] text-slate-900 focus:border-teal-700"
              />
            </label>
          )}

          {config.template === 'ledger' && (
            <label className="block space-y-1.5">
              <span className="text-[13px] font-medium text-slate-700">
                {isBn ? 'মুদ্রার চিহ্ন' : 'Currency Symbol'}
              </span>
              <select
                value={config.currencySymbol}
                onChange={(e) => update('currencySymbol', e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-900"
              >
                <option value="৳">৳ (BDT — টাকা)</option>
                <option value="₹">₹ (INR — রুপি)</option>
                <option value="$">$ (USD — ডলার)</option>
                <option value="€">€ (EUR — ইউরো)</option>
              </select>
            </label>
          )}

          {config.template === 'habit' && (
            <label className="block space-y-1.5">
              <span className="text-[13px] font-medium text-slate-700">
                {isBn ? 'দৈনিক কাউন্টার লক্ষ্য' : 'Daily Counter Goal'}
              </span>
              <input
                type="number"
                min={1}
                max={9999}
                value={config.dailyGoal}
                onChange={(e) =>
                  update('dailyGoal', Math.max(1, parseInt(e.target.value, 10) || 1))
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] tabular-nums text-slate-900"
              />
            </label>
          )}

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-[13px] font-medium text-slate-700">
                {isBn ? 'ভার্সন নাম' : 'Version Name'}
              </span>
              <input
                type="text"
                value={config.versionName}
                onChange={(e) => update('versionName', e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-mono text-[13px] tabular-nums text-slate-900"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-[13px] font-medium text-slate-700">
                {isBn ? 'ভার্সন কোড' : 'Version Code'}
              </span>
              <input
                type="number"
                min={1}
                value={config.versionCode}
                onChange={(e) =>
                  update('versionCode', Math.max(1, parseInt(e.target.value, 10) || 1))
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-mono text-[13px] tabular-nums text-slate-900"
              />
            </label>
          </div>
        </div>
      </section>

      <hr className="border-slate-200" />

      {/* 03. Theme & Color */}
      <section className="space-y-4">
        <h2 className="text-[17px] font-semibold text-slate-900">
          {isBn ? '03. রঙ ও থিম' : '03. Appearance & Accent'}
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          {ACCENT_SWATCHES.map((swatch) => {
            const active =
              config.accentColor.toLowerCase() === swatch.hex.toLowerCase();
            return (
              <button
                key={swatch.id}
                type="button"
                onClick={() => update('accentColor', swatch.hex)}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3 py-2 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-slate-900 bg-white text-slate-900'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                <span
                  className="h-4 w-4 rounded-full"
                  style={{ backgroundColor: swatch.hex }}
                  aria-hidden="true"
                />
                <span>{isBn ? swatch.labelBn : swatch.labelEn}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 pt-1">
          <span className="text-[13px] font-medium text-slate-700 mr-2">
            {isBn ? 'অ্যাপের থিম:' : 'App Theme:'}
          </span>
          <div className="inline-flex rounded-lg bg-slate-200/70 p-1">
            <button
              type="button"
              onClick={() => update('darkMode', false)}
              className={`rounded-md px-3.5 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                !config.darkMode
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {isBn ? 'লাইট মোড' : 'Light Mode'}
            </button>
            <button
              type="button"
              onClick={() => update('darkMode', true)}
              className={`rounded-md px-3.5 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                config.darkMode
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {isBn ? 'ডার্ক মোড' : 'Dark Mode'}
            </button>
          </div>
        </div>
      </section>

      <hr className="border-slate-200" />

      {/* 04. GitHub Actions & SDK */}
      <section className="space-y-4">
        <div>
          <h2 className="text-[17px] font-semibold text-slate-900">
            {isBn
              ? '04. GitHub Actions বিল্ড অপশন'
              : '04. GitHub Actions Build Options'}
          </h2>
          <p className="text-[13px] text-slate-500">
            {isBn
              ? 'Gradle 8.9 ও JDK 17 ব্যবহার করে কোনো বাড়তি সেটআপ ছাড়াই স্বয়ংক্রিয় APK তৈরি হবে।'
              : 'Uses Gradle 8.9 and Temurin JDK 17 on ubuntu-latest with zero wrapper setup required.'}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <span className="text-[13px] font-medium text-slate-700">
              {isBn ? 'APK সাইনিং মোড' : 'APK Signing Mode'}
            </span>
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-200/70 p-1">
              <button
                type="button"
                onClick={() => update('signingMode', 'debug')}
                className={`rounded-md px-3 py-2 text-[12.5px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  config.signingMode === 'debug'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isBn ? 'Debug (দ্রুত)' : 'Debug (Instant)'}
              </button>
              <button
                type="button"
                onClick={() => update('signingMode', 'release')}
                className={`rounded-md px-3 py-2 text-[12.5px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  config.signingMode === 'release'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isBn ? 'Release (সাইনড)' : 'Release (Signed)'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-[13px] font-medium text-slate-700">Min SDK</span>
              <select
                value={config.minSdk}
                onChange={(e) => update('minSdk', Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] tabular-nums text-slate-900"
              >
                <option value={21}>API 21 (Android 5.0)</option>
                <option value={24}>API 24 (Android 7.0)</option>
                <option value={26}>API 26 (Android 8.0)</option>
                <option value={28}>API 28 (Android 9.0)</option>
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-[13px] font-medium text-slate-700">Target SDK</span>
              <select
                value={config.targetSdk}
                onChange={(e) => update('targetSdk', Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] tabular-nums text-slate-900"
              >
                <option value={34}>API 34 (Android 14)</option>
                <option value={35}>API 35 (Android 15)</option>
              </select>
            </label>
          </div>
        </div>

        {/* Triggers & Permissions */}
        <div className="grid gap-4 sm:grid-cols-2 pt-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
            <div className="text-[13px] font-semibold text-slate-900">
              {isBn ? 'বিল্ড ট্রিগার' : 'Workflow Triggers'}
            </div>
            <label className="flex items-center gap-2.5 text-[13px] text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={config.triggerOnPush}
                onChange={(e) => update('triggerOnPush', e.target.checked)}
                className="h-4 w-4 accent-teal-700"
              />
              <span>
                {isBn ? 'main ব্রাঞ্চে Push করলে' : 'On push to main / master'}
              </span>
            </label>
            <label className="flex items-center gap-2.5 text-[13px] text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={config.triggerOnTag}
                onChange={(e) => update('triggerOnTag', e.target.checked)}
                className="h-4 w-4 accent-teal-700"
              />
              <span>
                {isBn ? 'রিলিজ ট্যাগ (v1.0.0) দিলে' : 'On version tag (v*)'}
              </span>
            </label>
            <div className="text-[12px] text-slate-500 pt-1">
              {isBn
                ? 'ম্যানুয়াল Run (workflow_dispatch) সবসময় চালু থাকে।'
                : 'Manual workflow_dispatch trigger is always enabled.'}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
            <div className="text-[13px] font-semibold text-slate-900">
              {isBn ? 'অ্যান্ড্রয়েড পারমিশন' : 'Android Permissions'}
            </div>
            <label className="flex items-center gap-2.5 text-[13px] text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={config.permissions.internet || config.template === 'webview'}
                disabled={config.template === 'webview'}
                onChange={(e) =>
                  update('permissions', {
                    ...config.permissions,
                    internet: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-teal-700"
              />
              <span className="font-mono text-[12px]">INTERNET</span>
            </label>
            <label className="flex items-center gap-2.5 text-[13px] text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={config.permissions.networkState || config.template === 'webview'}
                disabled={config.template === 'webview'}
                onChange={(e) =>
                  update('permissions', {
                    ...config.permissions,
                    networkState: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-teal-700"
              />
              <span className="font-mono text-[12px]">ACCESS_NETWORK_STATE</span>
            </label>
            <label className="flex items-center gap-2.5 text-[13px] text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={config.permissions.vibrate}
                onChange={(e) =>
                  update('permissions', {
                    ...config.permissions,
                    vibrate: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-teal-700"
              />
              <span className="font-mono text-[12px]">VIBRATE</span>
            </label>
          </div>
        </div>
      </section>
    </div>
  );
}
