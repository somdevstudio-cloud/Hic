import JSZip from 'jszip';
import { AndroidAppConfig, GeneratedFile } from '../types/appConfig';
import { getAccentSwatch, sanitizeRepoSlug } from '../data/presets';

const escapeXml = (str: string): string =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, "\\'");

const escapeHtml = (str: string): string =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const escapeKotlin = (str: string): string =>
  str.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\$/g, '\\$');

const buildSinglePageAssetHtml = (config: AndroidAppConfig): string => {
  const swatch = getAccentSwatch(config.accentColor);
  const accent = config.darkMode ? swatch.darkHex : config.accentColor;
  const bg = config.darkMode ? '#0F172A' : '#F6F7F9';
  const surface = config.darkMode ? '#1E293B' : '#FFFFFF';
  const subtle = config.darkMode ? '#334155' : '#F1F5F9';
  const text = config.darkMode ? '#F8FAFC' : '#0F172A';
  const muted = config.darkMode ? '#94A3B8' : '#64748B';
  const border = config.darkMode ? '#334155' : '#E2E8F0';
  const safeName = escapeHtml(config.appName || 'আমার অ্যাপ');
  const safeSubtitle = escapeHtml(config.appSubtitle || 'সিঙ্গেল পেজ অ্যান্ড্রয়েড অ্যাপ');
  const safeCurrency = escapeHtml(config.currencySymbol || '৳');

  if (config.template === 'ledger') {
    return `<!doctype html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>${safeName}</title>
  <style>
    :root {
      --accent: ${accent};
      --bg: ${bg};
      --surface: ${surface};
      --subtle: ${subtle};
      --text: ${text};
      --muted: ${muted};
      --border: ${border};
    }
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
    body {
      font-family: system-ui, -apple-system, "Noto Sans Bengali", sans-serif;
      background: var(--bg);
      color: var(--text);
      padding-bottom: 92px;
      line-height: 1.5;
    }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 20;
      background: var(--accent);
      color: #ffffff;
      padding: 18px 16px 16px;
    }
    .topbar h1 { font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
    .topbar p { font-size: 13px; opacity: 0.88; margin-top: 2px; }
    .wrap { padding: 16px; max-width: 560px; margin: 0 auto; }
    .balance-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 18px;
    }
    .label { font-size: 12px; color: var(--muted); }
    .balance {
      font-size: 32px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      margin-top: 4px;
    }
    .summary-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-top: 14px;
      padding-top: 14px;
      border-top: 1px solid var(--border);
    }
    .sum-val { font-size: 16px; font-weight: 600; font-variant-numeric: tabular-nums; }
    .income-text { color: #16a34a; }
    .expense-text { color: #dc2626; }
    .form-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 16px;
      margin-top: 14px;
    }
    .segmented {
      display: grid;
      grid-template-columns: 1fr 1fr;
      background: var(--subtle);
      padding: 4px;
      border-radius: 10px;
      margin-bottom: 12px;
    }
    .segmented button {
      border: none;
      background: transparent;
      color: var(--muted);
      padding: 8px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .segmented button.active {
      background: var(--surface);
      color: var(--text);
      box-shadow: 0 1px 2px rgba(0,0,0,0.08);
    }
    .input-row { display: grid; grid-template-columns: 1.5fr 1fr; gap: 10px; }
    input {
      width: 100%;
      padding: 11px 12px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text);
      font-size: 14px;
    }
    .btn-primary {
      width: 100%;
      margin-top: 10px;
      padding: 12px;
      border: none;
      border-radius: 10px;
      background: var(--accent);
      color: #ffffff;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin: 20px 2px 10px;
      font-size: 13px;
      font-weight: 600;
      color: var(--muted);
    }
    .clear-btn {
      background: none;
      border: none;
      color: var(--muted);
      font-size: 12px;
      cursor: pointer;
      text-decoration: underline;
    }
    .list {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      overflow: hidden;
    }
    .row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 13px 16px;
      border-bottom: 1px solid var(--border);
    }
    .row:last-child { border-bottom: none; }
    .row-title { font-size: 14px; font-weight: 600; }
    .row-meta { font-size: 12px; color: var(--muted); }
    .row-right { display: flex; align-items: center; gap: 10px; }
    .del-btn {
      border: none;
      background: transparent;
      color: var(--muted);
      font-size: 18px;
      line-height: 1;
      padding: 4px;
      cursor: pointer;
    }
    .empty {
      padding: 28px 16px;
      text-align: center;
      color: var(--muted);
      font-size: 13px;
    }
  </style>
</head>
<body>
  <header class="topbar">
    <h1>${safeName}</h1>
    <p>${safeSubtitle}</p>
  </header>

  <main class="wrap">
    <section class="balance-card">
      <div class="label">বর্তমান ব্যালেন্স</div>
      <div class="balance" id="balanceDisplay">${safeCurrency} 0</div>
      <div class="summary-row">
        <div>
          <div class="label">মোট আয়</div>
          <div class="sum-val income-text" id="incomeDisplay">${safeCurrency} 0</div>
        </div>
        <div>
          <div class="label">মোট ব্যয়</div>
          <div class="sum-val expense-text" id="expenseDisplay">${safeCurrency} 0</div>
        </div>
      </div>
    </section>

    <section class="form-card">
      <div class="segmented">
        <button id="typeIncome" class="active" type="button">আয় (+)</button>
        <button id="typeExpense" type="button">ব্যয় (-)</button>
      </div>
      <div class="input-row">
        <input id="entryTitle" type="text" placeholder="বিবরণ লিখুন..." />
        <input id="entryAmount" type="number" inputmode="decimal" placeholder="পরিমাণ" />
      </div>
      <button id="addBtn" class="btn-primary" type="button">হিসাবে যোগ করুন</button>
    </section>

    <div class="section-head">
      <span id="countLabel">সাম্প্রতিক হিসাব (0)</span>
      <button id="clearBtn" class="clear-btn" type="button">সব মুছুন</button>
    </div>

    <section class="list" id="entryList"></section>
  </main>

  <script>
    (function () {
      const STORAGE_KEY = 'droidaction_ledger_v1';
      const CURRENCY = '${safeCurrency}';
      let entryType = 'income';
      let entries = [];

      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) entries = JSON.parse(saved);
      } catch (e) {}

      const el = (id) => document.getElementById(id);
      const notify = (msg) => {
        if (window.AndroidBridge && window.AndroidBridge.showToast) {
          window.AndroidBridge.showToast(msg);
        }
      };
      const vibrate = () => {
        if (window.AndroidBridge && window.AndroidBridge.vibrate) {
          window.AndroidBridge.vibrate();
        }
      };

      function formatMoney(num) {
        return CURRENCY + ' ' + Math.round(num).toLocaleString('en-US');
      }

      function save() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); } catch (e) {}
      }

      function render() {
        let income = 0, expense = 0;
        entries.forEach((item) => {
          if (item.type === 'income') income += item.amount;
          else expense += item.amount;
        });

        el('balanceDisplay').textContent = formatMoney(income - expense);
        el('incomeDisplay').textContent = formatMoney(income);
        el('expenseDisplay').textContent = formatMoney(expense);
        el('countLabel').textContent = 'সাম্প্রতিক হিসাব (' + entries.length + ')';

        const list = el('entryList');
        if (entries.length === 0) {
          list.innerHTML = '<div class="empty">এখনও কোনো হিসাব যোগ করা হয়নি।</div>';
          return;
        }

        list.innerHTML = '';
        entries.forEach((item) => {
          const row = document.createElement('div');
          row.className = 'row';
          const left = document.createElement('div');
          const title = document.createElement('div');
          title.className = 'row-title';
          title.textContent = item.title;
          const meta = document.createElement('div');
          meta.className = 'row-meta';
          meta.textContent = item.date + ' · ' + (item.type === 'income' ? 'আয়' : 'ব্যয়');
          left.appendChild(title);
          left.appendChild(meta);

          const right = document.createElement('div');
          right.className = 'row-right';
          const amt = document.createElement('span');
          amt.className = 'sum-val ' + (item.type === 'income' ? 'income-text' : 'expense-text');
          amt.textContent = (item.type === 'income' ? '+' : '-') + formatMoney(item.amount);
          const del = document.createElement('button');
          del.className = 'del-btn';
          del.textContent = '×';
          del.setAttribute('aria-label', 'মুছে ফেলুন');
          del.onclick = () => {
            entries = entries.filter((x) => x.id !== item.id);
            save();
            render();
          };
          right.appendChild(amt);
          right.appendChild(del);

          row.appendChild(left);
          row.appendChild(right);
          list.appendChild(row);
        });
      }

      el('typeIncome').onclick = () => {
        entryType = 'income';
        el('typeIncome').classList.add('active');
        el('typeExpense').classList.remove('active');
      };

      el('typeExpense').onclick = () => {
        entryType = 'expense';
        el('typeExpense').classList.add('active');
        el('typeIncome').classList.remove('active');
      };

      el('addBtn').onclick = () => {
        const title = el('entryTitle').value.trim();
        const amount = parseFloat(el('entryAmount').value);
        if (!title || isNaN(amount) || amount <= 0) {
          notify('সঠিক বিবরণ ও পরিমাণ লিখুন');
          return;
        }
        const now = new Date();
        const date = now.toLocaleDateString('bn-BD', { day: 'numeric', month: 'short' });
        entries.unshift({ id: String(Date.now()), title, amount, type: entryType, date });
        el('entryTitle').value = '';
        el('entryAmount').value = '';
        save();
        render();
        vibrate();
        notify('হিসাব যোগ হয়েছে');
      };

      el('clearBtn').onclick = () => {
        if (entries.length === 0) return;
        entries = [];
        save();
        render();
        notify('সব হিসাব মুছে ফেলা হয়েছে');
      };

      render();
    })();
  </script>
</body>
</html>
`;
  }

  if (config.template === 'habit') {
    return `<!doctype html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>${safeName}</title>
  <style>
    :root {
      --accent: ${accent};
      --bg: ${bg};
      --surface: ${surface};
      --subtle: ${subtle};
      --text: ${text};
      --muted: ${muted};
      --border: ${border};
    }
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
    body {
      font-family: system-ui, -apple-system, "Noto Sans Bengali", sans-serif;
      background: var(--bg);
      color: var(--text);
      padding-bottom: 48px;
      line-height: 1.5;
    }
    .topbar {
      background: var(--accent);
      color: #ffffff;
      padding: 18px 16px 16px;
    }
    .topbar h1 { font-size: 20px; font-weight: 700; }
    .topbar p { font-size: 13px; opacity: 0.88; margin-top: 2px; }
    .wrap { padding: 16px; max-width: 560px; margin: 0 auto; }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 18px;
      margin-bottom: 14px;
    }
    .counter-wrap { text-align: center; }
    .count {
      font-size: 52px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      line-height: 1.1;
      margin: 8px 0;
    }
    .goal { font-size: 13px; color: var(--muted); }
    .bar-bg {
      height: 8px;
      background: var(--subtle);
      border-radius: 999px;
      overflow: hidden;
      margin: 14px 0 16px;
    }
    .bar-fill {
      height: 100%;
      background: var(--accent);
      width: 0%;
      transition: width 0.2s ease;
    }
    .btn-row { display: grid; grid-template-columns: 1fr 1.6fr 1fr; gap: 10px; }
    button {
      border: none;
      border-radius: 12px;
      padding: 12px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-main { background: var(--accent); color: #ffffff; }
    .btn-soft { background: var(--subtle); color: var(--text); }
    .add-row { display: grid; grid-template-columns: 1fr auto; gap: 8px; margin-bottom: 12px; }
    input {
      width: 100%;
      padding: 10px 12px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text);
      font-size: 14px;
    }
    .habit-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 0;
      border-bottom: 1px solid var(--border);
      gap: 10px;
    }
    .habit-row:last-child { border-bottom: none; padding-bottom: 0; }
    .habit-left { display: flex; align-items: center; gap: 10px; flex: 1; cursor: pointer; }
    .check {
      width: 22px;
      height: 22px;
      border-radius: 6px;
      border: 2px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 13px;
      flex-shrink: 0;
    }
    .check.done { background: var(--accent); border-color: var(--accent); }
    .done-text { text-decoration: line-through; color: var(--muted); }
    .del { background: transparent; color: var(--muted); padding: 4px 8px; font-size: 18px; }
  </style>
</head>
<body>
  <header class="topbar">
    <h1>${safeName}</h1>
    <p>${safeSubtitle}</p>
  </header>

  <main class="wrap">
    <section class="card counter-wrap">
      <div class="goal">আজকের কাউন্টার (লক্ষ্য: ${config.dailyGoal})</div>
      <div class="count" id="countVal">0</div>
      <div class="bar-bg"><div class="bar-fill" id="barFill"></div></div>
      <div class="btn-row">
        <button class="btn-soft" id="decBtn" type="button">− ১</button>
        <button class="btn-main" id="incBtn" type="button">+ যোগ করুন</button>
        <button class="btn-soft" id="rstBtn" type="button">রিসেট</button>
      </div>
    </section>

    <section class="card">
      <div class="add-row">
        <input id="habitInput" type="text" placeholder="নতুন অভ্যাস লিখুন..." />
        <button class="btn-main" id="addHabitBtn" type="button">যোগ</button>
      </div>
      <div id="habitList"></div>
    </section>
  </main>

  <script>
    (function () {
      const GOAL = ${Math.max(1, config.dailyGoal)};
      const KEY = 'droidaction_habit_v1';
      let state = { count: 0, habits: [] };
      try {
        const saved = localStorage.getItem(KEY);
        if (saved) state = JSON.parse(saved);
      } catch (e) {}

      const el = (id) => document.getElementById(id);
      const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
      const vibrate = () => {
        if (window.AndroidBridge && window.AndroidBridge.vibrate) window.AndroidBridge.vibrate();
      };

      function render() {
        el('countVal').textContent = state.count;
        const pct = Math.min(100, Math.round((state.count / GOAL) * 100));
        el('barFill').style.width = pct + '%';

        const list = el('habitList');
        list.innerHTML = '';
        if (!state.habits.length) {
          list.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:13px;padding:16px 0;">নতুন অভ্যাস যোগ করে শুরু করুন।</div>';
          return;
        }
        state.habits.forEach((h) => {
          const row = document.createElement('div');
          row.className = 'habit-row';
          const left = document.createElement('div');
          left.className = 'habit-left';
          left.onclick = () => {
            h.done = !h.done;
            save();
            render();
            vibrate();
          };
          const box = document.createElement('div');
          box.className = 'check' + (h.done ? ' done' : '');
          box.textContent = h.done ? '✓' : '';
          const txt = document.createElement('span');
          txt.className = h.done ? 'done-text' : '';
          txt.textContent = h.title;
          left.appendChild(box);
          left.appendChild(txt);

          const del = document.createElement('button');
          del.className = 'del';
          del.textContent = '×';
          del.onclick = () => {
            state.habits = state.habits.filter((x) => x.id !== h.id);
            save();
            render();
          };

          row.appendChild(left);
          row.appendChild(del);
          list.appendChild(row);
        });
      }

      el('incBtn').onclick = () => { state.count += 1; save(); render(); vibrate(); };
      el('decBtn').onclick = () => { state.count = Math.max(0, state.count - 1); save(); render(); };
      el('rstBtn').onclick = () => { state.count = 0; save(); render(); };
      el('addHabitBtn').onclick = () => {
        const title = el('habitInput').value.trim();
        if (!title) return;
        state.habits.unshift({ id: String(Date.now()), title, done: false });
        el('habitInput').value = '';
        save();
        render();
      };

      render();
    })();
  </script>
</body>
</html>
`;
  }

  return `<!doctype html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeName}</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      font-family: system-ui, -apple-system, "Noto Sans Bengali", sans-serif;
      background: ${bg};
      color: ${text};
      padding: 24px;
      text-align: center;
    }
    .box {
      background: ${surface};
      border: 1px solid ${border};
      border-radius: 18px;
      padding: 28px 22px;
      max-width: 340px;
    }
    h1 { font-size: 20px; margin-bottom: 8px; }
    p { font-size: 14px; color: ${muted}; margin-bottom: 18px; }
    button {
      background: ${accent};
      color: #ffffff;
      border: none;
      padding: 11px 22px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="box">
    <h1>ইন্টারনেট সংযোগ নেই</h1>
    <p>অনুগ্রহ করে মোবাইল ডেটা বা ওয়াইফাই চালু করে আবার চেষ্টা করুন।</p>
    <button onclick="location.href='${escapeHtml(config.webviewUrl || 'https://example.com')}'">পুনরায় চেষ্টা করুন</button>
  </div>
</body>
</html>
`;
};

export const generateAndroidProject = (config: AndroidAppConfig): GeneratedFile[] => {
  const pkgPath = config.packageName.replace(/\./g, '/');
  const statusBarColor = config.darkMode ? '#0F172A' : config.accentColor;
  const isWebView = config.template === 'webview';
  const startUrl = isWebView
    ? config.webviewUrl.trim() || 'https://example.com'
    : 'file:///android_asset/index.html';

  const permissionsXml: string[] = [];
  if (config.permissions.internet || isWebView) {
    permissionsXml.push('    <uses-permission android:name="android.permission.INTERNET" />');
  }
  if (config.permissions.networkState || isWebView) {
    permissionsXml.push(
      '    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />'
    );
  }
  if (config.permissions.vibrate) {
    permissionsXml.push('    <uses-permission android:name="android.permission.VIBRATE" />');
  }

  // Merge push blocks cleanly if both triggerOnPush and triggerOnTag are enabled
  const workflowOnLines: string[] = [];
  if (config.triggerOnPush || config.triggerOnTag) {
    workflowOnLines.push('  push:');
    if (config.triggerOnPush) {
      workflowOnLines.push('    branches:', '      - main', '      - master');
    }
    if (config.triggerOnTag) {
      workflowOnLines.push('    tags:', "      - 'v*'");
    }
  }
  workflowOnLines.push('  workflow_dispatch:');

  const buildCommand =
    config.signingMode === 'release' ? 'gradle assembleRelease --stacktrace' : 'gradle assembleDebug --stacktrace';

  const artifactPath =
    config.signingMode === 'release'
      ? 'app/build/outputs/apk/release/*.apk'
      : 'app/build/outputs/apk/debug/*.apk';

  const artifactName =
    config.signingMode === 'release'
      ? `${sanitizeRepoSlug(config.appName)}-release-apk`
      : `${sanitizeRepoSlug(config.appName)}-debug-apk`;

  const signingStep =
    config.signingMode === 'release'
      ? `      - name: Decode Release Keystore
        env:
          KEYSTORE_BASE64: \${{ secrets.KEYSTORE_BASE64 }}
        run: |
          if [ -n "$KEYSTORE_BASE64" ]; then
            echo "$KEYSTORE_BASE64" | base64 --decode > app/release.jks
          else
            echo "KEYSTORE_BASE64 secret not set. Generating unsigned/debug-signed fallback check."
            exit 1
          fi

      - name: Build Release APK
        env:
          KEYSTORE_PASSWORD: \${{ secrets.KEYSTORE_PASSWORD }}
          KEY_ALIAS: \${{ secrets.KEY_ALIAS }}
          KEY_PASSWORD: \${{ secrets.KEY_PASSWORD }}
        run: ${buildCommand}`
      : `      - name: Build Debug APK
        run: ${buildCommand}`;

  const workflowYaml = `name: Build Android APK

on:
${workflowOnLines.join('\n')}

jobs:
  build-apk:
    runs-on: ubuntu-latest
    timeout-minutes: 20

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '17'

      - name: Setup Gradle 8.9
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.9'

${signingStep}

      - name: Upload APK artifact
        uses: actions/upload-artifact@v4
        with:
          name: ${artifactName}
          path: ${artifactPath}
          if-no-files-found: error
          retention-days: 30
`;

  const releaseSigningBlock =
    config.signingMode === 'release'
      ? `
    signingConfigs {
        create("release") {
            val keystoreFile = file("release.jks")
            if (keystoreFile.exists()) {
                storeFile = keystoreFile
                storePassword = System.getenv("KEYSTORE_PASSWORD")
                keyAlias = System.getenv("KEY_ALIAS")
                keyPassword = System.getenv("KEY_PASSWORD")
            }
        }
    }
`
      : '';

  const appBuildGradle = `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "${config.packageName}"
    compileSdk = ${config.targetSdk}

    defaultConfig {
        applicationId = "${config.packageName}"
        minSdk = ${config.minSdk}
        targetSdk = ${config.targetSdk}
        versionCode = ${Math.max(1, config.versionCode)}
        versionName = "${escapeKotlin(config.versionName)}"
    }
${releaseSigningBlock}
    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )${config.signingMode === 'release' ? '\n            signingConfig = signingConfigs.getByName("release")' : ''}
        }
        debug {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
}
`;

  const rootBuildGradle = `plugins {
    id("com.android.application") version "8.7.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
}
`;

  const settingsGradle = `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "${escapeKotlin(sanitizeRepoSlug(config.appName))}"
include(":app")
`;

  const gradleProperties = `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`;

  const androidManifest = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

${permissionsXml.join('\n')}

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.SinglePageApp">

        <activity
            android:name=".MainActivity"
            android:configChanges="orientation|screenSize|keyboardHidden"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

    </application>

</manifest>
`;

  const vibrateHelper = config.permissions.vibrate
    ? `        @JavascriptInterface
        fun vibrate() {
            val vibrator = getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vibrator?.vibrate(VibrationEffect.createOneShot(25, VibrationEffect.DEFAULT_AMPLITUDE))
            } else {
                @Suppress("DEPRECATION")
                vibrator?.vibrate(25)
            }
        }`
    : `        @JavascriptInterface
        fun vibrate() {
            // Enable VIBRATE permission in DroidAction to activate haptic feedback.
        }`;

  const vibrateImports = config.permissions.vibrate
    ? `import android.content.Context
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator\n`
    : '';

  const mainActivityKt = `package ${config.packageName}

import android.annotation.SuppressLint
${vibrateImports}import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.WindowCompat

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        window.statusBarColor = Color.parseColor("${statusBarColor}")
        WindowCompat.getInsetsController(window, window.decorView).isAppearanceLightStatusBars = false

        webView = WebView(this)
        setContentView(webView)

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            cacheMode = WebSettings.LOAD_DEFAULT
            allowFileAccess = true
            setSupportZoom(false)
        }

        webView.addJavascriptInterface(AndroidBridge(), "AndroidBridge")

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                val url = request?.url ?: return false
                val scheme = url.scheme ?: return false
                if (scheme == "file" || scheme == "http" || scheme == "https") {
                    ${
                      isWebView
                        ? 'return false'
                        : `if (scheme == "file") return false
                    startActivity(Intent(Intent.ACTION_VIEW, url))
                    return true`
                    }
                }
                startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url.toString())))
                return true
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                if (request?.isForMainFrame == true) {
                    view?.loadUrl("file:///android_asset/index.html")
                }
            }
        }

        webView.loadUrl("${escapeKotlin(startUrl)}")

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) {
                    webView.goBack()
                } else {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        })
    }

    inner class AndroidBridge {
        @JavascriptInterface
        fun showToast(message: String) {
            runOnUiThread {
                Toast.makeText(this@MainActivity, message, Toast.LENGTH_SHORT).show()
            }
        }

${vibrateHelper}
    }
}
`;

  const stringsXml = `<resources>
    <string name="app_name">${escapeXml(config.appName || 'Amar App')}</string>
</resources>
`;

  const themesXml = `<resources>
    <style name="Theme.SinglePageApp" parent="Theme.Material3.${
      config.darkMode ? 'Dark' : 'Light'
    }.NoActionBar">
        <item name="colorPrimary">${config.accentColor}</item>
        <item name="android:statusBarColor">${statusBarColor}</item>
        <item name="android:windowBackground">${config.darkMode ? '#0F172A' : '#F6F7F9'}</item>
    </style>
</resources>
`;

  const icBackground = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="${config.accentColor}"
        android:pathData="M0,0h108v108h-108z" />
</vector>
`;

  const icForeground = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M36,28h36c4.4,0 8,3.6 8,8v36c0,4.4 -3.6,8 -8,8H36c-4.4,0 -8,-3.6 -8,-8V36c0,-4.4 3.6,-8 8,-8zM36,36v36h36V36H36z" />
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M43,46h22v5H43zM43,56h15v5H43z" />
</vector>
`;

  const icLauncherAnyDpi = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`;

  const gitignore = `*.iml
.gradle
/local.properties
/.idea
.DS_Store
/build
/app/build
/captures
.externalNativeBuild
.cxx
*.jks
*.keystore
`;

  const readmeMd = `# ${config.appName}

সিঙ্গেল পেজ অ্যান্ড্রয়েড অ্যাপ — GitHub Actions দিয়ে স্বয়ংক্রিয় APK বিল্ড করার জন্য প্রস্তুত।

## প্রোজেক্ট তথ্য
- **Package Name:** \`${config.packageName}\`
- **Version:** \`${config.versionName}\` (${config.versionCode})
- **Min SDK:** Android ${config.minSdk}
- **Target SDK:** Android ${config.targetSdk}
- **Build Mode:** ${config.signingMode === 'release' ? 'Signed Release APK' : 'Debug APK (Zero-secret instant build)'}

## GitHub Actions দিয়ে APK বিল্ড করার নিয়ম

1. এই ZIP ফাইলটি আনজিপ করুন।
2. GitHub-এ একটি নতুন Repository তৈরি করুন (Public বা Private)।
3. সব ফাইল (বিশেষ করে \`.github/workflows/build-apk.yml\`) Repository-তে পুশ বা আপলোড করুন:
   \`\`\`bash
   git init
   git add .
   git commit -m "Initial Android single-page app"
   git branch -M main
   git remote add origin https://github.com/<আপনার-ইউজারনেম>/<রিপো-নাম>.git
   git push -u origin main
   \`\`\`
4. GitHub-এর **Actions** ট্যাবে যান — \`Build Android APK\` ওয়ার্কফ্লো স্বয়ংক্রিয়ভাবে চালু হবে।
5. বিল্ড শেষ হলে (~২ মিনিট) **Artifacts** সেকশন থেকে \`${artifactName}\` ডাউনলোড করে আনজিপ করুন এবং আপনার ফোনে \`.apk\` ইনস্টল করুন।
${
  config.signingMode === 'release'
    ? `
## Release Signing Secrets
Repository **Settings → Secrets and variables → Actions**-এ নিচের ৪টি secret যোগ করুন:
- \`KEYSTORE_BASE64\` — আপনার \`.jks\` ফাইলের Base64 টেক্সট
- \`KEYSTORE_PASSWORD\`
- \`KEY_ALIAS\`
- \`KEY_PASSWORD\`
`
    : ''
}
`;

  return [
    {
      path: '.github/workflows/build-apk.yml',
      language: 'yaml',
      content: workflowYaml,
      group: 'workflow',
    },
    {
      path: `app/src/main/java/${pkgPath}/MainActivity.kt`,
      language: 'kotlin',
      content: mainActivityKt,
      group: 'android',
    },
    {
      path: 'app/src/main/assets/index.html',
      language: 'html',
      content: buildSinglePageAssetHtml(config),
      group: 'ui',
    },
    {
      path: 'app/src/main/AndroidManifest.xml',
      language: 'xml',
      content: androidManifest,
      group: 'android',
    },
    {
      path: 'app/build.gradle.kts',
      language: 'gradle',
      content: appBuildGradle,
      group: 'gradle',
    },
    {
      path: 'build.gradle.kts',
      language: 'gradle',
      content: rootBuildGradle,
      group: 'gradle',
    },
    {
      path: 'settings.gradle.kts',
      language: 'gradle',
      content: settingsGradle,
      group: 'gradle',
    },
    {
      path: 'gradle.properties',
      language: 'properties',
      content: gradleProperties,
      group: 'gradle',
    },
    {
      path: 'app/proguard-rules.pro',
      language: 'text',
      content: '# Keep JavascriptInterface bridge methods\n-keepclassmembers class * {\n    @android.webkit.JavascriptInterface <methods>;\n}\n',
      group: 'gradle',
    },
    {
      path: 'app/src/main/res/values/strings.xml',
      language: 'xml',
      content: stringsXml,
      group: 'android',
    },
    {
      path: 'app/src/main/res/values/themes.xml',
      language: 'xml',
      content: themesXml,
      group: 'android',
    },
    {
      path: 'app/src/main/res/drawable/ic_launcher_background.xml',
      language: 'xml',
      content: icBackground,
      group: 'android',
    },
    {
      path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
      language: 'xml',
      content: icForeground,
      group: 'android',
    },
    {
      path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
      language: 'xml',
      content: icLauncherAnyDpi,
      group: 'android',
    },
    {
      path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml',
      language: 'xml',
      content: icLauncherAnyDpi,
      group: 'android',
    },
    {
      path: '.gitignore',
      language: 'text',
      content: gitignore,
      group: 'docs',
    },
    {
      path: 'README.md',
      language: 'markdown',
      content: readmeMd,
      group: 'docs',
    },
  ];
};

export const downloadProjectZip = async (
  config: AndroidAppConfig,
  files: GeneratedFile[]
): Promise<string> => {
  const zip = new JSZip();
  files.forEach((file) => {
    zip.file(file.path, file.content);
  });
  const blob = await zip.generateAsync({ type: 'blob' });
  const slug = sanitizeRepoSlug(config.appName);
  const fileName = `${slug}-android-project.zip`;

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);

  return fileName;
};

export const downloadSingleFile = (file: GeneratedFile): void => {
  const name = file.path.split('/').pop() || 'file.txt';
  const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
};
