import React, { useState } from 'react';
import {
  generateS1QL,
  generateMockS1Logs,
  generateInvestigationReport,
} from '../services/geminiService';
import {
  Terminal,
  Play,
  FileText,
  Database,
  Loader2,
  AlertTriangle,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';

export const AutoInvestigator: React.FC = () => {
  const [alertText, setAlertText] = useState('');
  const [stage, setStage] = useState<0 | 1 | 2 | 3>(0); // 0: Input, 1: Querying, 2: Fetching Data, 3: Reporting

  const [s1ql, setS1ql] = useState('');
  const [logs, setLogs] = useState('');
  const [report, setReport] = useState('');
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);

  const addConsoleLog = (msg: string) => {
    setConsoleLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const runInvestigation = async () => {
    if (!alertText) return;

    setStage(1);
    setConsoleLogs([]);
    setS1ql('');
    setLogs('');
    setReport('');

    addConsoleLog('Initializing DGX-A100 Investigation Pipeline...');

    // Step 1: Generate Query
    addConsoleLog('Analyzing Alert Context...');
    const query = await generateS1QL(alertText);
    setS1ql(query);
    addConsoleLog('S1QL 2.0 Query Generated.');

    // Step 2: Fetch Data (Simulated)
    await new Promise((r) => setTimeout(r, 800));
    setStage(2);
    addConsoleLog(`Connecting to SentinelOne Data Lake...`);
    addConsoleLog(`Executing Query: ${query.substring(0, 30)}...`);

    const mockLogs = await generateMockS1Logs(alertText);
    setLogs(mockLogs);
    addConsoleLog('Retrieved 24 pertinent events from endpoint history.');

    // Step 3: Analyze
    await new Promise((r) => setTimeout(r, 800));
    setStage(3);
    addConsoleLog('Streaming events to LLM Context Window...');
    addConsoleLog('Generating Analyst Report...');

    const finalReport = await generateInvestigationReport(alertText, mockLogs);
    setReport(finalReport);
    addConsoleLog('Investigation Complete.');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-8rem)]">
      {/* Left Column: Controls & Console */}
      <div className="flex flex-col gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
          <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            Alert Ingestion
          </h2>
          <textarea
            className="w-full h-32 bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50 resize-none font-mono"
            placeholder="Paste SentinelOne Alert Description here...
e.g., 'Malicious PowerShell execution detected on workstation WKSTN-88. Heuristic detection of encoded command line.'"
            value={alertText}
            onChange={(e) => setAlertText(e.target.value)}
          />
          <button
            onClick={runInvestigation}
            disabled={stage > 0 && stage < 3}
            className={`mt-4 w-full py-2 rounded-lg font-bold flex items-center justify-center gap-2 transition-all ${
              stage > 0 && stage < 3
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg shadow-cyan-500/20'
            }`}
          >
            {stage > 0 && stage < 3 ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            {stage > 0 && stage < 3 ? 'Investigating...' : 'Start Auto-Investigation'}
          </button>
        </div>

        <div className="flex-1 bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs overflow-y-auto">
          <div className="flex items-center gap-2 text-slate-500 border-b border-slate-800 pb-2 mb-2">
            <Terminal className="w-3 h-3" /> System Console
          </div>
          <div className="space-y-1">
            {consoleLogs.length === 0 && (
              <span className="text-slate-600 italic">Ready for input...</span>
            )}
            {consoleLogs.map((log, i) => (
              <div key={i} className="text-green-400/80">
                {log}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Pipeline Visualization */}
      <div className="lg:col-span-2 space-y-4 overflow-y-auto pr-2">
        {/* Stage 1: S1QL */}
        <div
          className={`transition-all duration-500 ${stage >= 1 ? 'opacity-100 translate-x-0' : 'opacity-50 translate-x-4 grayscale'}`}
        >
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-2 bg-slate-800/50 border-b border-slate-800 flex items-center gap-2">
              <Database className="w-4 h-4 text-purple-400" />
              <span className="text-sm font-semibold text-slate-200">
                Stage 1: S1QL 2.0 Generation
              </span>
            </div>
            <div className="p-4 bg-slate-950">
              {s1ql ? (
                <code className="text-purple-300 font-mono text-sm break-all">{s1ql}</code>
              ) : (
                <div className="h-6 w-1/2 bg-slate-900/50 rounded animate-pulse"></div>
              )}
            </div>
          </div>
        </div>

        {/* Stage 2: Logs */}
        {stage >= 1 && (
          <div className="flex justify-center">
            <ChevronRight className="w-6 h-6 text-slate-700 rotate-90 lg:rotate-0" />
          </div>
        )}

        <div
          className={`transition-all duration-500 ${stage >= 2 ? 'opacity-100 translate-x-0' : 'opacity-50 translate-x-4 grayscale'}`}
        >
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-2 bg-slate-800/50 border-b border-slate-800 flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-semibold text-slate-200">
                Stage 2: Event Retrieval (JSON)
              </span>
            </div>
            <div className="p-4 bg-slate-950 max-h-48 overflow-y-auto custom-scrollbar">
              {logs ? (
                <pre className="text-amber-100/70 font-mono text-xs whitespace-pre-wrap">
                  {logs}
                </pre>
              ) : (
                <div className="space-y-2">
                  <div className="h-4 w-3/4 bg-slate-900/50 rounded animate-pulse"></div>
                  <div className="h-4 w-full bg-slate-900/50 rounded animate-pulse"></div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stage 3: Report */}
        {stage >= 2 && (
          <div className="flex justify-center">
            <ChevronRight className="w-6 h-6 text-slate-700 rotate-90 lg:rotate-0" />
          </div>
        )}

        <div
          className={`transition-all duration-500 ${stage >= 3 ? 'opacity-100 translate-x-0' : 'opacity-50 translate-x-4 grayscale'}`}
        >
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-[0_0_30px_rgba(6,182,212,0.1)]">
            <div className="px-4 py-2 bg-cyan-950/30 border-b border-cyan-500/30 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span className="text-sm font-semibold text-cyan-100">
                Stage 3: Auto-Analysis Verdict
              </span>
            </div>
            <div className="p-6 bg-slate-900">
              {report ? (
                <div className="prose prose-invert prose-sm max-w-none prose-headings:text-cyan-400 prose-p:text-slate-300">
                  <div className="whitespace-pre-line">{report}</div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="h-6 w-1/3 bg-slate-800 rounded animate-pulse"></div>
                  <div className="h-20 w-full bg-slate-800/50 rounded animate-pulse"></div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
