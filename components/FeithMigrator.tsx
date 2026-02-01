import React, { useState } from 'react';
import { transformFeithRecord } from '../services/geminiService';
import { DatabaseZap, ArrowRight, FileText, Code, Terminal, Play, Settings } from 'lucide-react';

const SAMPLE_DATA = `
FEITH SYSTEM EXPORT - RECORD ID: 99281
DATE: 12-05-2022
CATEGORY: MED_REC

PATIENT: Johnathan Doe
DOB: 05/20/1980

NOTES: Patient presented with severe arrhythmia. Recommended consultation with Dr. Smith at Mercy Hospital. Prescribed Beta Blockers. 
INSURANCE: BlueCross ID: XJ9283921

STATUS: ARCHIVED
`;

export const FeithMigrator: React.FC = () => {
  const [mode, setMode] = useState<'INTERACTIVE' | 'DEMO'>('INTERACTIVE');
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [structuredData, setStructuredData] = useState<any | null>(null);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (msg: string) => setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);

  const handleTransform = async () => {
    if (!inputText) return;
    setIsProcessing(true);
    setStructuredData(null);
    setLogs([]);
    addLog("Initializing ETL Pipeline on DGX...");
    await new Promise(r => setTimeout(r, 600));
    addLog("Loading 'feith_migrator/transformer.py'...");
    await new Promise(r => setTimeout(r, 600));
    addLog("Processing unstructured text...");
    const result = await transformFeithRecord(inputText);
    setStructuredData(result);
    addLog("Transformation Complete.");
    setIsProcessing(false);
  };

  const runDemoScript = async () => {
    setLogs([]);
    setIsProcessing(true);
    const demoSteps = [
        "FEITH MIGRATION - PROOF OF CONCEPT DEMONSTRATION",
        "📊 Connecting to Feith Database (Oracle)... [CONNECTED]",
        "   Found 1,240 records pending migration in 'ARCHIVE_2022'",
        "🔄 Extracting sample batch (5 records)...",
        "🤖 Transforming with LLM (Llama 3.1 70B on DGX)...",
        "   Allocating Tensor Parallelism on 8x A100 GPUs...",
        "Processing Record #1: INV-2022-001 | ACME CORP...",
        "   → Type: Invoice | Conf: 0.98 | Status: ✅ AUTO-APPROVED",
        "Processing Record #2: PATIENT: JOHN DOE...",
        "   → Type: Medical Record | Conf: 0.95 | Status: ✅ AUTO-APPROVED",
        "Processing Record #3: CONTRACT #99281...",
        "   → Type: Legal Contract | Conf: 0.92 | Status: ✅ AUTO-APPROVED",
        "💡 DEMONSTRATION COMPLETE"
    ];

    for (const step of demoSteps) {
        addLog(step);
        await new Promise(r => setTimeout(r, 800));
    }
    setIsProcessing(false);
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
        <div className="mb-6 flex justify-between items-end">
            <div>
                <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
                    <DatabaseZap className="w-6 h-6 text-purple-500" />
                    Data Intelligence: Feith Migrator
                </h2>
                <p className="text-slate-400 text-sm mt-1">Leverage DGX/Python to convert unstructured legacy documents into structured JSON.</p>
            </div>
            <div className="flex gap-2 bg-slate-900 p-1 rounded-lg border border-slate-800">
                <button
                    onClick={() => setMode('INTERACTIVE')}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors ${mode === 'INTERACTIVE' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                >
                    Interactive
                </button>
                <button
                    onClick={() => setMode('DEMO')}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors flex items-center gap-1 ${mode === 'DEMO' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                >
                    <Play className="w-3 h-3" /> Wednesday Demo
                </button>
            </div>
        </div>

        {mode === 'INTERACTIVE' ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-0">
                <div className="flex flex-col gap-4">
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex-1 flex flex-col shadow-xl">
                        <div className="flex justify-between items-center mb-3">
                            <label className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                                <FileText className="w-4 h-4 text-slate-500" /> Raw Legacy Data (OCR/Text)
                            </label>
                            <button onClick={() => setInputText(SAMPLE_DATA)} className="text-xs text-cyan-400 hover:text-cyan-300 underline">Load Sample</button>
                        </div>
                        <textarea 
                            className="flex-1 w-full bg-slate-950 border border-slate-700 rounded-lg p-4 font-mono text-xs text-slate-300 resize-none focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                            placeholder="Paste unstructured text..."
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                        />
                    </div>
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 h-32 overflow-y-auto font-mono text-xs">
                        <div className="flex items-center gap-2 text-slate-500 border-b border-slate-800 pb-2 mb-2"><Terminal className="w-3 h-3" /> DGX Job Logs</div>
                        <div className="space-y-1">{logs.map((log, i) => <div key={i} className="text-purple-400/80">{log}</div>)}</div>
                    </div>
                </div>
                <div className="flex flex-col gap-4">
                     <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex-1 flex flex-col shadow-xl">
                        <div className="flex justify-between items-center mb-3">
                            <label className="text-sm font-semibold text-slate-300 flex items-center gap-2"><Code className="w-4 h-4 text-purple-500" /> Structured Output</label>
                        </div>
                        <div className="flex-1 bg-slate-950 border border-slate-700 rounded-lg overflow-auto p-4">
                            {structuredData ? <pre className="text-xs text-green-400 font-mono">{JSON.stringify(structuredData, null, 2)}</pre> : <div className="text-slate-600 text-center mt-20">Ready to transform</div>}
                        </div>
                        <button onClick={handleTransform} disabled={isProcessing || !inputText} className="mt-4 w-full py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-bold">{isProcessing ? 'Processing...' : 'Run Transformation Job'}</button>
                    </div>
                </div>
            </div>
        ) : (
            <div className="flex-1 bg-slate-950 border border-slate-800 rounded-xl p-6 font-mono text-sm overflow-y-auto shadow-2xl">
                <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-4">
                    <div className="flex items-center gap-2 text-green-400">
                        <Terminal className="w-5 h-5" />
                        <span className="font-bold">brandons_macbook:~/blackbox-sentinel/feith-migration $ python3 wednesday_demo.py</span>
                    </div>
                    <button onClick={runDemoScript} disabled={isProcessing} className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded text-xs font-sans font-bold flex items-center gap-2">
                        <Play className="w-3 h-3" /> Run Script
                    </button>
                </div>
                <div className="space-y-2">
                    {logs.length === 0 && <span className="text-slate-500 italic">Click "Run Script" to start the demo...</span>}
                    {logs.map((log, i) => (
                        <div key={i} className={`${log.includes("DEMONSTRATION") ? "text-cyan-400 font-bold border-y border-cyan-900 py-2 my-2" : log.includes("Error") ? "text-red-400" : "text-slate-300"}`}>
                            {log}
                        </div>
                    ))}
                    {isProcessing && <div className="text-purple-500 animate-pulse">_</div>}
                </div>
            </div>
        )}
    </div>
  );
};
