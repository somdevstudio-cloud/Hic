import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Globe,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import {
  AndroidAppConfig,
  HabitItem,
  LedgerEntry,
  UiLanguage,
} from '../types/appConfig';
import {
  getAccentSwatch,
  INITIAL_HABITS,
  INITIAL_LEDGER_ENTRIES,
} from '../data/presets';

interface AndroidPhonePreviewProps {
  config: AndroidAppConfig;
  lang: UiLanguage;
}

const LEDGER_STORAGE_KEY = 'droidaction_preview_ledger_v1';
const HABIT_STORAGE_KEY = 'droidaction_preview_habits_v1';
const COUNT_STORAGE_KEY = 'droidaction_preview_count_v1';

export default function AndroidPhonePreview({
  config,
  lang,
}: AndroidPhonePreviewProps) {
  const isBn = lang === 'bn';
  const swatch = getAccentSwatch(config.accentColor);
  const accent = config.darkMode ? swatch.darkHex : config.accentColor;

  // Ledger state
  const [entries, setEntries] = useState<LedgerEntry[]>(() => {
    try {
      const saved = localStorage.getItem(LEDGER_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as LedgerEntry[];
    } catch {
      // Ignore storage errors
    }
    return INITIAL_LEDGER_ENTRIES;
  });
  const [entryType, setEntryType] = useState<'income' | 'expense'>('income');
  const [entryTitle, setEntryTitle] = useState('');
  const [entryAmount, setEntryAmount] = useState('');

  // Habit & Counter state
  const [count, setCount] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(COUNT_STORAGE_KEY);
      if (saved) return Number(saved) || 0;
    } catch {
      // Ignore storage errors
    }
    return 36;
  });
  const [habits, setHabits] = useState<HabitItem[]>(() => {
    try {
      const saved = localStorage.getItem(HABIT_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as HabitItem[];
    } catch {
      // Ignore storage errors
    }
    return INITIAL_HABITS;
  });
  const [newHabit, setNewHabit] = useState('');

  // WebView simulation state
  const [simulateOffline, setSimulateOffline] = useState(false);
  const [webviewRefreshing, setWebviewRefreshing] = useState(false);

  // Brief in-phone toast matching AndroidBridge.showToast()
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage errors
    }
  }, [entries]);

  useEffect(() => {
    try {
      localStorage.setItem(HABIT_STORAGE_KEY, JSON.stringify(habits));
    } catch {
      // Ignore storage errors
    }
  }, [habits]);

  useEffect(() => {
    try {
      localStorage.setItem(COUNT_STORAGE_KEY, String(count));
    } catch {
      // Ignore storage errors
    }
  }, [count]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 1800);
  };

  const totals = useMemo(() => {
    return entries.reduce(
      (acc, item) => {
        if (item.type === 'income') acc.income += item.amount;
        else acc.expense += item.amount;
        return acc;
      },
      { income: 0, expense: 0 }
    );
  }, [entries]);

  const balance = totals.income - totals.expense;
  const currency = config.currencySymbol || '৳';

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(entryAmount);
    if (!entryTitle.trim() || Number.isNaN(numericAmount) || numericAmount <= 0) {
      showToast(isBn ? 'সঠিক বিবরণ ও পরিমাণ লিখুন' : 'Enter valid title and amount');
      return;
    }
    const newItem: LedgerEntry = {
      id: String(Date.now()),
      title: entryTitle.trim(),
      amount: numericAmount,
      type: entryType,
      date: isBn ? 'এইমাত্র' : 'Just now',
    };
    setEntries((prev) => [newItem, ...prev]);
    setEntryTitle('');
    setEntryAmount('');
    showToast(isBn ? 'হিসাব যোগ হয়েছে' : 'Entry added');
  };

  const handleDeleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearEntries = () => {
    setEntries([]);
    showToast(isBn ? 'সব হিসাব মুছে ফেলা হয়েছে' : 'Cleared all entries');
  };

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabit.trim()) return;
    setHabits((prev) => [
      { id: String(Date.now()), title: newHabit.trim(), completed: false, streak: 0 },
      ...prev,
    ]);
    setNewHabit('');
    showToast(isBn ? 'নতুন অভ্যাস যোগ হয়েছে' : 'Habit added');
  };

  const handleToggleHabit = (id: string) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id
          ? {
              ...h,
              completed: !h.completed,
              streak: !h.completed ? h.streak + 1 : Math.max(0, h.streak - 1),
            }
          : h
      )
    );
  };

  const handleRefreshWebView = () => {
    setWebviewRefreshing(true);
    window.setTimeout(() => setWebviewRefreshing(false), 450);
  };

  const safeGoal = Math.max(1, config.dailyGoal || 100);
  const progressRatio = Math.min(1, count / safeGoal);
  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progressRatio);

  const phoneBg = config.darkMode ? '#0F172A' : '#F6F7F9';
  const cardBg = config.darkMode ? '#1E293B' : '#FFFFFF';
  const subtleBg = config.darkMode ? '#334155' : '#F1F5F9';
  const textMain = config.darkMode ? '#F8FAFC' : '#0F172A';
  const textMuted = config.darkMode ? '#94A3B8' : '#64748B';
  const borderColor = config.darkMode ? '#334155' : '#E2E8F0';
  const statusBarBg = config.darkMode ? '#0F172A' : config.accentColor;

  return (
    <div className="flex flex-col items-center">
      {/* Android Hardware Frame */}
      <div className="w-full max-w-[320px] rounded-[36px] bg-slate-900 p-2.5 shadow-xl shadow-slate-900/15">
        <div
          className="relative flex h-[600px] flex-col overflow-hidden rounded-[27px]"
          style={{ backgroundColor: phoneBg, color: textMain }}
        >
          {/* Android Status Bar */}
          <div
            className="flex items-center justify-between px-5 pt-2.5 pb-1.5 text-[11px] font-medium text-white/95"
            style={{ backgroundColor: statusBarBg }}
          >
            <span className="tabular-nums">9:41</span>
            <span
              className="h-2.5 w-2.5 rounded-full bg-slate-950/85"
              aria-hidden="true"
            />
            <div className="flex items-center gap-1.5">
              <Wifi className="h-3 w-3" />
              <span className="tabular-nums text-[10px]">92%</span>
            </div>
          </div>

          {/* App Header */}
          <div
            className="px-4 pt-3 pb-4 text-white"
            style={{ backgroundColor: statusBarBg }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="truncate text-[17px] font-bold leading-snug">
                  {config.appName || (isBn ? 'আমার অ্যাপ' : 'My App')}
                </h2>
                <p className="truncate text-[12px] text-white/85">
                  {config.appSubtitle ||
                    (isBn ? 'সিঙ্গেল পেজ অ্যান্ড্রয়েড অ্যাপ' : 'Single-page Android app')}
                </p>
              </div>
              {config.template === 'webview' && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSimulateOffline((v) => !v)}
                    aria-label={isBn ? 'অফলাইন অবস্থা পরীক্ষা' : 'Toggle offline preview'}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-white hover:bg-white/25 transition-colors cursor-pointer"
                    title={simulateOffline ? 'Show online' : 'Simulate offline'}
                  >
                    {simulateOffline ? (
                      <WifiOff className="h-3.5 w-3.5" />
                    ) : (
                      <Wifi className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleRefreshWebView}
                    aria-label={isBn ? 'রিলোড' : 'Reload'}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-white hover:bg-white/25 transition-colors cursor-pointer"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${webviewRefreshing ? 'animate-spin' : ''}`}
                    />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="subtle-scroll flex-1 overflow-y-auto p-3.5">
            {config.template === 'ledger' && (
              <div className="space-y-3">
                {/* Balance Card */}
                <div
                  className="rounded-2xl p-4"
                  style={{
                    backgroundColor: cardBg,
                    border: `1px solid ${borderColor}`,
                  }}
                >
                  <div className="text-[11px]" style={{ color: textMuted }}>
                    {isBn ? 'বর্তমান ব্যালেন্স' : 'Current Balance'}
                  </div>
                  <div className="mt-0.5 text-2xl font-bold tabular-nums">
                    {currency} {Math.round(balance).toLocaleString('en-US')}
                  </div>
                  <div
                    className="mt-3 grid grid-cols-2 gap-3 pt-3"
                    style={{ borderTop: `1px solid ${borderColor}` }}
                  >
                    <div>
                      <div className="text-[10px]" style={{ color: textMuted }}>
                        {isBn ? 'মোট আয়' : 'Income'}
                      </div>
                      <div className="text-[13px] font-semibold tabular-nums text-emerald-600">
                        {currency} {Math.round(totals.income).toLocaleString('en-US')}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px]" style={{ color: textMuted }}>
                        {isBn ? 'মোট ব্যয়' : 'Expense'}
                      </div>
                      <div className="text-[13px] font-semibold tabular-nums text-rose-600">
                        {currency} {Math.round(totals.expense).toLocaleString('en-US')}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Add Entry Form */}
                <form
                  onSubmit={handleAddEntry}
                  className="rounded-2xl p-3"
                  style={{
                    backgroundColor: cardBg,
                    border: `1px solid ${borderColor}`,
                  }}
                >
                  <div
                    className="mb-2.5 grid grid-cols-2 gap-1 rounded-lg p-1"
                    style={{ backgroundColor: subtleBg }}
                  >
                    <button
                      type="button"
                      onClick={() => setEntryType('income')}
                      className="rounded-md py-1.5 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      style={
                        entryType === 'income'
                          ? { backgroundColor: cardBg, color: textMain }
                          : { color: textMuted }
                      }
                    >
                      {isBn ? 'আয় (+)' : 'Income (+)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEntryType('expense')}
                      className="rounded-md py-1.5 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      style={
                        entryType === 'expense'
                          ? { backgroundColor: cardBg, color: textMain }
                          : { color: textMuted }
                      }
                    >
                      {isBn ? 'ব্যয় (−)' : 'Expense (−)'}
                    </button>
                  </div>
                  <div className="grid grid-cols-[1.45fr_1fr] gap-2">
                    <input
                      type="text"
                      value={entryTitle}
                      onChange={(e) => setEntryTitle(e.target.value)}
                      placeholder={isBn ? 'বিবরণ...' : 'Title...'}
                      className="w-full rounded-lg px-2.5 py-2 text-[12px]"
                      style={{
                        backgroundColor: phoneBg,
                        color: textMain,
                        border: `1px solid ${borderColor}`,
                      }}
                    />
                    <input
                      type="number"
                      inputMode="decimal"
                      value={entryAmount}
                      onChange={(e) => setEntryAmount(e.target.value)}
                      placeholder={isBn ? 'পরিমাণ' : 'Amount'}
                      className="w-full rounded-lg px-2.5 py-2 text-[12px] tabular-nums"
                      style={{
                        backgroundColor: phoneBg,
                        color: textMain,
                        border: `1px solid ${borderColor}`,
                      }}
                    />
                  </div>
                  <button
                    type="submit"
                    className="mt-2.5 w-full rounded-lg py-2 text-[12px] font-semibold text-white transition-opacity hover:opacity-95 cursor-pointer"
                    style={{ backgroundColor: config.accentColor }}
                  >
                    {isBn ? 'হিসাবে যোগ করুন' : 'Add Entry'}
                  </button>
                </form>

                {/* Entries List */}
                <div className="flex items-center justify-between px-1 pt-1 text-[11px] font-medium" style={{ color: textMuted }}>
                  <span className="tabular-nums">
                    {isBn
                      ? `সাম্প্রতিক হিসাব (${entries.length})`
                      : `Recent Entries (${entries.length})`}
                  </span>
                  {entries.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearEntries}
                      className="underline hover:opacity-80 cursor-pointer"
                    >
                      {isBn ? 'সব মুছুন' : 'Clear all'}
                    </button>
                  )}
                </div>

                <div
                  className="overflow-hidden rounded-2xl"
                  style={{
                    backgroundColor: cardBg,
                    border: `1px solid ${borderColor}`,
                  }}
                >
                  {entries.length === 0 ? (
                    <div
                      className="px-4 py-6 text-center text-[12px]"
                      style={{ color: textMuted }}
                    >
                      {isBn
                        ? 'এখনও কোনো হিসাব যোগ করা হয়নি।'
                        : 'No entries logged yet.'}
                    </div>
                  ) : (
                    entries.map((item, idx) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 px-3 py-2.5"
                        style={
                          idx < entries.length - 1
                            ? { borderBottom: `1px solid ${borderColor}` }
                            : undefined
                        }
                      >
                        <div className="min-w-0">
                          <div className="truncate text-[12.5px] font-semibold">
                            {item.title}
                          </div>
                          <div className="text-[10.5px]" style={{ color: textMuted }}>
                            {item.date} ·{' '}
                            {item.type === 'income'
                              ? isBn
                                ? 'আয়'
                                : 'Income'
                              : isBn
                                ? 'ব্যয়'
                                : 'Expense'}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`text-[12px] font-semibold tabular-nums ${
                              item.type === 'income'
                                ? 'text-emerald-600'
                                : 'text-rose-600'
                            }`}
                          >
                            {item.type === 'income' ? '+' : '−'}
                            {currency}
                            {Math.round(item.amount).toLocaleString('en-US')}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteEntry(item.id)}
                            aria-label={isBn ? 'মুছে ফেলুন' : 'Delete entry'}
                            className="flex h-6 w-6 items-center justify-center rounded hover:opacity-70 cursor-pointer"
                            style={{ color: textMuted }}
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {config.template === 'habit' && (
              <div className="space-y-3">
                {/* Counter Card with SVG Progress Ring */}
                <div
                  className="flex flex-col items-center rounded-2xl p-4"
                  style={{
                    backgroundColor: cardBg,
                    border: `1px solid ${borderColor}`,
                  }}
                >
                  <div className="text-[11px]" style={{ color: textMuted }}>
                    {isBn
                      ? `আজকের লক্ষ্য: ${safeGoal}`
                      : `Daily goal: ${safeGoal}`}
                  </div>
                  <div className="relative my-3 flex items-center justify-center">
                    <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r={ringRadius}
                        fill="none"
                        stroke={subtleBg}
                        strokeWidth="8"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r={ringRadius}
                        fill="none"
                        stroke={accent}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={ringCircumference}
                        strokeDashoffset={ringOffset}
                        style={{ transition: 'stroke-dashoffset 200ms ease' }}
                      />
                    </svg>
                    <div className="absolute text-center">
                      <div className="text-2xl font-bold tabular-nums leading-none">
                        {count}
                      </div>
                      <div className="mt-1 text-[10px] tabular-nums" style={{ color: textMuted }}>
                        {Math.round(progressRatio * 100)}%
                      </div>
                    </div>
                  </div>
                  <div className="grid w-full grid-cols-[1fr_1.5fr_1fr] gap-2">
                    <button
                      type="button"
                      onClick={() => setCount((c) => Math.max(0, c - 1))}
                      aria-label="Decrease"
                      className="flex h-10 items-center justify-center rounded-xl cursor-pointer"
                      style={{ backgroundColor: subtleBg, color: textMain }}
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCount((c) => c + 1);
                        if (count + 1 === safeGoal) {
                          showToast(isBn ? 'আজকের লক্ষ্য পূর্ণ হয়েছে!' : 'Goal reached!');
                        }
                      }}
                      className="flex h-10 items-center justify-center gap-1 rounded-xl text-[12px] font-semibold text-white cursor-pointer"
                      style={{ backgroundColor: config.accentColor }}
                    >
                      <Plus className="h-4 w-4" />
                      <span>{isBn ? 'যোগ' : 'Add'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCount(0);
                        showToast(isBn ? 'রিসেট হয়েছে' : 'Reset');
                      }}
                      aria-label="Reset"
                      className="flex h-10 items-center justify-center rounded-xl cursor-pointer"
                      style={{ backgroundColor: subtleBg, color: textMain }}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Habit Checklist */}
                <div
                  className="rounded-2xl p-3"
                  style={{
                    backgroundColor: cardBg,
                    border: `1px solid ${borderColor}`,
                  }}
                >
                  <form onSubmit={handleAddHabit} className="mb-2.5 flex gap-2">
                    <input
                      type="text"
                      value={newHabit}
                      onChange={(e) => setNewHabit(e.target.value)}
                      placeholder={isBn ? 'নতুন অভ্যাস লিখুন...' : 'New habit...'}
                      className="min-w-0 flex-1 rounded-lg px-2.5 py-2 text-[12px]"
                      style={{
                        backgroundColor: phoneBg,
                        color: textMain,
                        border: `1px solid ${borderColor}`,
                      }}
                    />
                    <button
                      type="submit"
                      className="rounded-lg px-3 py-2 text-[12px] font-semibold text-white shrink-0 cursor-pointer"
                      style={{ backgroundColor: config.accentColor }}
                    >
                      {isBn ? 'যোগ' : 'Add'}
                    </button>
                  </form>
                  <div className="divide-y" style={{ borderColor }}>
                    {habits.map((h) => (
                      <div
                        key={h.id}
                        className="flex items-center justify-between gap-2 py-2.5"
                        style={{ borderColor }}
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleHabit(h.id)}
                          className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer"
                        >
                          <span
                            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border"
                            style={
                              h.completed
                                ? {
                                    backgroundColor: accent,
                                    borderColor: accent,
                                    color: '#FFFFFF',
                                  }
                                : { borderColor }
                            }
                          >
                            {h.completed && <Check className="h-3 w-3" />}
                          </span>
                          <div className="min-w-0">
                            <div
                              className={`truncate text-[12.5px] font-medium ${
                                h.completed ? 'line-through opacity-55' : ''
                              }`}
                            >
                              {h.title}
                            </div>
                            <div className="text-[10px] tabular-nums" style={{ color: textMuted }}>
                              {isBn ? `${h.streak} দিন টানা` : `${h.streak} day streak`}
                            </div>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setHabits((prev) => prev.filter((item) => item.id !== h.id))
                          }
                          aria-label="Delete habit"
                          className="p-1 opacity-60 hover:opacity-100 cursor-pointer"
                          style={{ color: textMuted }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {config.template === 'webview' && (
              <div className="flex h-full flex-col gap-3">
                {/* Address Bar Preview */}
                <div
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-[11px]"
                  style={{
                    backgroundColor: cardBg,
                    border: `1px solid ${borderColor}`,
                    color: textMuted,
                  }}
                >
                  <Globe className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate font-mono">
                    {config.webviewUrl || 'https://example.com'}
                  </span>
                </div>

                {simulateOffline ? (
                  <div
                    className="flex flex-1 flex-col items-center justify-center rounded-2xl p-6 text-center"
                    style={{
                      backgroundColor: cardBg,
                      border: `1px solid ${borderColor}`,
                    }}
                  >
                    <WifiOff className="mb-3 h-8 w-8 opacity-60" style={{ color: textMuted }} />
                    <h3 className="text-[15px] font-bold">
                      {isBn ? 'ইন্টারনেট সংযোগ নেই' : 'No internet connection'}
                    </h3>
                    <p className="mt-1.5 text-[12px]" style={{ color: textMuted }}>
                      {isBn
                        ? 'মোবাইল ডেটা বা ওয়াইফাই চালু করে আবার চেষ্টা করুন।'
                        : 'Please check your network and try again.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSimulateOffline(false)}
                      className="mt-4 rounded-xl px-4 py-2 text-[12px] font-semibold text-white cursor-pointer"
                      style={{ backgroundColor: config.accentColor }}
                    >
                      {isBn ? 'পুনরায় চেষ্টা করুন' : 'Retry'}
                    </button>
                  </div>
                ) : (
                  <div
                    className="flex flex-1 flex-col justify-between rounded-2xl p-5"
                    style={{
                      backgroundColor: cardBg,
                      border: `1px solid ${borderColor}`,
                    }}
                  >
                    <div>
                      <div className="text-[11px]" style={{ color: textMuted }}>
                        {isBn ? 'WebView কন্টেইনার সক্রিয়' : 'WebView Container Active'}
                      </div>
                      <h3 className="mt-1 text-[16px] font-bold">
                        {config.appName || 'WebView App'}
                      </h3>
                      <p className="mt-2 text-[12px] leading-relaxed" style={{ color: textMuted }}>
                        {isBn
                          ? 'APK ইনস্টল করলে আপনার দেওয়া ওয়েবসাইটটি সরাসরি ফুলস্ক্রিনে ওপেন হবে। ব্যাক বাটন, DOM Storage এবং অফলাইন পেজ স্বয়ংক্রিয়ভাবে কাজ করবে।'
                          : 'On Android, this URL loads natively full-screen with hardware back button navigation, DOM storage, and built-in offline fallback.'}
                      </p>
                    </div>
                    <div
                      className="rounded-xl p-3 text-[11px] font-mono space-y-1"
                      style={{ backgroundColor: subtleBg, color: textMain }}
                    >
                      <div className="flex justify-between">
                        <span style={{ color: textMuted }}>JavaScript</span>
                        <span>enabled</span>
                      </div>
                      <div className="flex justify-between">
                        <span style={{ color: textMuted }}>DOM Storage</span>
                        <span>enabled</span>
                      </div>
                      <div className="flex justify-between">
                        <span style={{ color: textMuted }}>Offline Page</span>
                        <span>assets/index.html</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Native Android Toast Overlay */}
          {toast && (
            <div className="pointer-events-none absolute right-4 bottom-12 left-4 flex justify-center">
              <div className="rounded-full bg-slate-900/90 px-4 py-2 text-[11.5px] font-medium text-white shadow-md">
                {toast}
              </div>
            </div>
          )}

          {/* Android Gesture Navigation Bar */}
          <div
            className="flex items-center justify-center py-2.5"
            style={{ backgroundColor: phoneBg }}
          >
            <div
              className="h-1 w-24 rounded-full"
              style={{
                backgroundColor: config.darkMode
                  ? 'rgba(248, 250, 252, 0.3)'
                  : 'rgba(15, 23, 42, 0.2)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Launcher Icon Preview */}
      <div className="mt-5 flex w-full max-w-[320px] items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-bold text-white shadow-sm"
            style={{ backgroundColor: config.accentColor }}
          >
            {(config.iconInitials || config.appName.slice(0, 2) || 'AP').slice(0, 2)}
          </div>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold text-slate-900">
              {config.appName || (isBn ? 'আমার অ্যাপ' : 'My App')}
            </div>
            <div className="truncate font-mono text-[11px] text-slate-500">
              {config.packageName}
            </div>
          </div>
        </div>
        <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-500">
          v{config.versionName}
        </span>
      </div>
    </div>
  );
}
