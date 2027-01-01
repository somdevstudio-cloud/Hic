import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, Search } from 'lucide-react';
import { GeneratedFile, UiLanguage } from '../types/appConfig';
import { downloadSingleFile } from '../utils/androidProjectGenerator';

interface CodeExplorerProps {
  files: GeneratedFile[];
  lang: UiLanguage;
}

type GroupFilter = 'all' | GeneratedFile['group'];

export default function CodeExplorer({ files, lang }: CodeExplorerProps) {
  const isBn = lang === 'bn';
  const [selectedPath, setSelectedPath] = useState<string>(
    files[0]?.path || '.github/workflows/build-apk.yml'
  );
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const filteredFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return files.filter((f) => {
      const matchGroup = groupFilter === 'all' || f.group === groupFilter;
      const matchSearch = !q || f.path.toLowerCase().includes(q);
      return matchGroup && matchSearch;
    });
  }, [files, groupFilter, searchQuery]);

  const activeFile =
    files.find((f) => f.path === selectedPath) || filteredFiles[0] || files[0];

  const handleCopy = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      window.setTimeout(() => setCopiedPath(null), 1600);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const lines = useMemo(
    () => (activeFile ? activeFile.content.split('\n') : []),
    [activeFile]
  );

  const filterTabs: { id: GroupFilter; label: string }[] = [
    { id: 'all', label: isBn ? 'সব' : 'All' },
    { id: 'workflow', label: 'Workflow' },
    { id: 'android', label: 'Kotlin & XML' },
    { id: 'ui', label: 'UI HTML' },
    { id: 'gradle', label: 'Gradle' },
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setGroupFilter(tab.id)}
              className={`rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                groupFilter === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-56">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isBn ? 'ফাইল খুঁজুন...' : 'Filter files...'}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-[12.5px] text-slate-900 focus:border-teal-700 focus:bg-white"
          />
        </div>
      </div>

      {/* Main Split Pane */}
      <div className="grid lg:grid-cols-[290px_1fr]">
        {/* File Tree */}
        <aside className="subtle-scroll max-h-[300px] overflow-y-auto border-b border-slate-200 bg-slate-50/70 p-2 lg:max-h-[620px] lg:border-r lg:border-b-0">
          {filteredFiles.length === 0 ? (
            <div className="px-3 py-8 text-center text-[12.5px] text-slate-500">
              {isBn ? 'কোনো ফাইল পাওয়া যায়নি।' : 'No matching files.'}
            </div>
          ) : (
            <ul className="space-y-0.5">
              {filteredFiles.map((file) => {
                const fileName = file.path.split('/').pop() || file.path;
                const dirPath = file.path.includes('/')
                  ? file.path.slice(0, file.path.lastIndexOf('/'))
                  : '';
                const isActive = activeFile?.path === file.path;
                return (
                  <li key={file.path}>
                    <button
                      type="button"
                      onClick={() => setSelectedPath(file.path)}
                      className={`flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-teal-700 text-white'
                          : 'text-slate-700 hover:bg-slate-200/60'
                      }`}
                    >
                      <FileCode2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          isActive ? 'text-white/90' : 'text-slate-400'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="truncate font-mono text-[12px] font-medium">
                          {fileName}
                        </div>
                        {dirPath && (
                          <div
                            className={`truncate font-mono text-[10px] ${
                              isActive ? 'text-teal-100' : 'text-slate-400'
                            }`}
                          >
                            {dirPath}
                          </div>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        {/* Dark Code Viewer */}
        <div className="flex min-w-0 flex-col bg-slate-900">
          {activeFile && (
            <>
              <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-4 py-2.5">
                <span className="truncate font-mono text-[12px] text-slate-300">
                  {activeFile.path}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-[11.5px] font-medium text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {copiedPath === activeFile.path ? (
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
                  <button
                    type="button"
                    onClick={() => downloadSingleFile(activeFile)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-[11.5px] font-medium text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{isBn ? 'ডাউনলোড' : 'Save'}</span>
                  </button>
                </div>
              </div>

              <div className="dark-scroll max-h-[560px] overflow-auto p-4 font-mono text-[12.5px] leading-6 text-slate-100">
                <table className="w-full border-collapse">
                  <tbody>
                    {lines.map((line, i) => (
                      <tr key={i}>
                        <td className="select-none pr-4 text-right align-top text-slate-500 tabular-nums">
                          {i + 1}
                        </td>
                        <td className="whitespace-pre text-slate-100">{line || ' '}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
