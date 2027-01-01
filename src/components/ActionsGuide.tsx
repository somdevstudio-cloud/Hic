import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { AndroidAppConfig, UiLanguage } from '../types/appConfig';
import { sanitizeRepoSlug } from '../data/presets';

interface ActionsGuideProps {
  config: AndroidAppConfig;
  lang: UiLanguage;
  onDownloadZip: () => void;
}

export default function ActionsGuide({
  config,
  lang,
  onDownloadZip,
}: ActionsGuideProps) {
  const isBn = lang === 'bn';
  const slug = sanitizeRepoSlug(config.appName);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyCommand = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const gitCommands = `git init
git add .
git commit -m "Initial single-page Android app"
git branch -M main
git remote add origin https://github.com/<USERNAME>/${slug}.git
git push -u origin main`;

  const keystoreCommand = `keytool -genkey -v -keystore release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload
base64 -w 0 release.jks`;

  const steps = isBn
    ? [
        {
          num: '01.',
          title: 'প্রোজেক্ট ZIP ডাউনলোড ও আনজিপ করুন',
          body: 'উপরের "ZIP ডাউনলোড" বাটনে ক্লিক করে সম্পূর্ণ অ্যান্ড্রয়েড প্রোজেক্টটি নামিয়ে নিন এবং কম্পিউটারে আনজিপ করুন। এতে `.github/workflows/build-apk.yml`, `MainActivity.kt`, Gradle ফাইল এবং `assets/index.html` সবই সাজানো আছে।',
        },
        {
          num: '02.',
          title: 'GitHub-এ নতুন Repository তৈরি করে ফাইল পুশ করুন',
          body: `GitHub-এ "${slug}" নামে একটি নতুন Public অথবা Private রিপোজিটরি খুলে নিচের কমান্ডগুলো টার্মিনালে চালান (অথবা সরাসরি সব ফাইল আপলোড করুন)।`,
        },
        {
          num: '03.',
          title: 'GitHub Actions ট্যাবে স্বয়ংক্রিয় বিল্ড দেখুন',
          body: 'Push করার সাথে সাথেই GitHub-এর Actions ট্যাবে "Build Android APK" ওয়ার্কফ্লো চালু হয়ে যাবে। Ubuntu সার্ভারে JDK 17 ও Gradle 8.9 দিয়ে প্রায় ১.৫–২ মিনিটে APK তৈরি হবে।',
        },
        {
          num: '04.',
          title: 'Artifacts থেকে APK ডাউনলোড ও ইনস্টল করুন',
          body: `বিল্ড সম্পন্ন হলে সেই Workflow Run পেজের নিচে Artifacts সেকশন থেকে "${slug}-${config.signingMode}-apk" ডাউনলোড করে আনজিপ করুন এবং আপনার অ্যান্ড্রয়েড ফোনে ইনস্টল করুন।`,
        },
      ]
    : [
        {
          num: '01.',
          title: 'Download and extract the project ZIP',
          body: 'Click "Download ZIP" to save the full Android project including `.github/workflows/build-apk.yml`, `MainActivity.kt`, Gradle DSL files, and your single-page `assets/index.html`.',
        },
        {
          num: '02.',
          title: 'Create a GitHub repository and push files',
          body: `Create an empty repository named "${slug}" on GitHub, then run the commands below in your extracted folder.`,
        },
        {
          num: '03.',
          title: 'Watch the workflow build your APK',
          body: 'GitHub Actions runs "Build Android APK" automatically on push (or manually from the Actions tab via Run workflow) using JDK 17 and Gradle 8.9.',
        },
        {
          num: '04.',
          title: 'Download and install the APK artifact',
          body: `Once green, scroll to Artifacts at the bottom of the workflow run, download "${slug}-${config.signingMode}-apk", unzip it, and install the APK on your phone.`,
        },
      ];

  return (
    <div className="max-w-3xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {isBn
              ? 'GitHub Actions দিয়ে APK বিল্ড গাইড'
              : 'Build Your APK with GitHub Actions'}
          </h2>
          <p className="mt-1.5 text-[14.5px] text-slate-600">
            {isBn
              ? 'কম্পিউটারে Android Studio ইনস্টল ছাড়াই শুধু GitHub ব্যবহার করে APK তৈরি করুন।'
              : 'Compile your single-page Android app straight on GitHub runners without installing Android Studio.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onDownloadZip}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="h-4 w-4" />
          <span>{isBn ? 'ZIP ডাউনলোড' : 'Download ZIP'}</span>
        </button>
      </div>

      {/* 4 Editorial Steps */}
      <ol className="space-y-6">
        {steps.map((step, idx) => (
          <li
            key={step.num}
            className="border-b border-slate-200 pb-6 last:border-b-0 last:pb-0"
          >
            <h3 className="text-[16.5px] font-semibold text-slate-900">
              {step.num} {step.title}
            </h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-slate-600">
              {step.body}
            </p>

            {idx === 1 && (
              <div className="mt-4 overflow-hidden rounded-xl bg-slate-900">
                <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-[11.5px] font-mono text-slate-400">
                  <span>Terminal</span>
                  <button
                    type="button"
                    onClick={() => copyCommand('git', gitCommands)}
                    className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-slate-200 hover:bg-slate-800 cursor-pointer"
                  >
                    {copiedKey === 'git' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>{isBn ? 'কপি হয়েছে' : 'Copied'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>{isBn ? 'কপি' : 'Copy'}</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-6 text-slate-100">
                  {gitCommands}
                </pre>
              </div>
            )}
          </li>
        ))}
      </ol>

      {/* Release Keystore Section when Signed Release is selected */}
      {config.signingMode === 'release' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <h3 className="text-[15.5px] font-semibold text-slate-900">
            {isBn
              ? 'Release Signed APK এর জন্য প্রয়োজনীয় Secrets'
              : 'Required GitHub Secrets for Signed Release APK'}
          </h3>
          <p className="text-[13.5px] text-slate-600">
            {isBn
              ? 'Repository Settings → Secrets and variables → Actions এ নিচের ৪টি Secret যোগ করুন:'
              : 'Add these four secrets under Repository Settings → Secrets and variables → Actions:'}
          </p>
          <div className="grid gap-2 font-mono text-[12.5px] sm:grid-cols-2">
            <div className="rounded-lg bg-slate-100 px-3 py-2 text-slate-800">
              KEYSTORE_BASE64
            </div>
            <div className="rounded-lg bg-slate-100 px-3 py-2 text-slate-800">
              KEYSTORE_PASSWORD
            </div>
            <div className="rounded-lg bg-slate-100 px-3 py-2 text-slate-800">
              KEY_ALIAS
            </div>
            <div className="rounded-lg bg-slate-100 px-3 py-2 text-slate-800">
              KEY_PASSWORD
            </div>
          </div>
          <div className="overflow-hidden rounded-xl bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-[11.5px] font-mono text-slate-400">
              <span>Generate keystore & Base64</span>
              <button
                type="button"
                onClick={() => copyCommand('key', keystoreCommand)}
                className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                {copiedKey === 'key' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>{isBn ? 'কপি হয়েছে' : 'Copied'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>{isBn ? 'কপি' : 'Copy'}</span>
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-[12px] leading-6 text-slate-100">
              {keystoreCommand}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
