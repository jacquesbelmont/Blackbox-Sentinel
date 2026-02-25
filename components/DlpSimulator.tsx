import React, { useState } from 'react';
import { analyzeTextForDlp } from '../services/geminiService';
import { DlpScanResult } from '../types';
import { Send, Lock, Check, Shield, FileJson, Eraser, AlertTriangle, Terminal } from 'lucide-react';

export const DlpSimulator: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [scanResult, setScanResult] = useState<DlpScanResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [sanitizeMode, setSanitizeMode] = useState(false);
  const [showRawJson, setShowRawJson] = useState(false);

  const handleSimulateSend = async () => {
    if (!inputText.trim()) return;

    setIsScanning(true);
    setScanResult(null);

    // Call Gemini Service acting as Presidio
    const result = await analyzeTextForDlp(inputText, sanitizeMode);

    setScanResult(result);
    setIsScanning(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[calc(100vh-8rem)]">
      {/* Input Side */}
      <div className="flex flex-col gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl flex-1 flex flex-col">
          <div className="mb-4 flex justify-between items-start">
            <div>
              <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
                <Send className="w-5 h-5 text-cyan-500" />
                Employee Chat Simulator
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Simulates: <code className="bg-slate-800 px-1 rounded">POST /analyze</code> from
                Chrome Extension
              </p>
            </div>

            <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-lg border border-slate-800">
              <button
                onClick={() => setSanitizeMode(false)}
                className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${!sanitizeMode ? 'bg-slate-800 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
              >
                Block Mode
              </button>
              <button
                onClick={() => setSanitizeMode(true)}
                className={`px-3 py-1.5 rounded text-xs font-medium transition-colors flex items-center gap-1 ${sanitizeMode ? 'bg-cyan-600 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <Eraser className="w-3 h-3" />
                Sanitize
              </button>
            </div>
          </div>

          <textarea
            className="w-full flex-1 bg-slate-950 border border-slate-700 rounded-lg p-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 resize-none font-mono text-sm placeholder:text-slate-600 leading-relaxed"
            placeholder="Paste text with PII to test Microsoft Presidio engine...
            
Examples:
- My SSN is 123-45-6789
- Email me at john.doe@company.com
- Patient diagnosed with arrhythmia"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />

          <div className="mt-4 flex justify-between items-center">
            <div className="text-xs text-slate-500 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
              Backend: Localhost:8000
            </div>
            <button
              onClick={handleSimulateSend}
              disabled={isScanning || !inputText}
              className={`px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition-all ${
                isScanning
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
              }`}
            >
              {isScanning ? (
                'Processing...'
              ) : (
                <>
                  Scan Text <Shield className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Result Side */}
      <div className="flex flex-col h-full overflow-hidden">
        {scanResult ? (
          <div
            className={`flex-1 rounded-xl border flex flex-col shadow-2xl transition-all animate-in fade-in slide-in-from-right-4 duration-500 overflow-hidden ${
              scanResult.has_pii
                ? sanitizeMode
                  ? 'bg-amber-950/10 border-amber-500/30'
                  : 'bg-red-950/10 border-red-500/30'
                : 'bg-green-950/10 border-green-500/30'
            }`}
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-800/50 flex justify-between items-start">
              <div className="flex items-center gap-4">
                {scanResult.has_pii ? (
                  sanitizeMode ? (
                    <div className="p-3 bg-amber-500/20 rounded-full text-amber-400">
                      <Eraser className="w-6 h-6" />
                    </div>
                  ) : (
                    <div className="p-3 bg-red-500/20 rounded-full text-red-400">
                      <AlertTriangle className="w-6 h-6" />
                    </div>
                  )
                ) : (
                  <div className="p-3 bg-green-500/20 rounded-full text-green-400">
                    <Check className="w-6 h-6" />
                  </div>
                )}
                <div>
                  <h3
                    className={`text-lg font-bold ${
                      !scanResult.has_pii
                        ? 'text-green-400'
                        : sanitizeMode
                          ? 'text-amber-400'
                          : 'text-red-400'
                    }`}
                  >
                    {!scanResult.has_pii
                      ? 'Clean Traffic'
                      : sanitizeMode
                        ? 'PII Sanitized'
                        : 'Traffic Blocked'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Action:{' '}
                    {!scanResult.has_pii ? 'Allow' : sanitizeMode ? 'Redact & Send' : 'Drop Packet'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowRawJson(!showRawJson)}
                className={`p-2 rounded hover:bg-slate-800 transition-colors ${showRawJson ? 'text-cyan-400 bg-slate-800' : 'text-slate-500'}`}
                title="Toggle JSON View"
              >
                <FileJson className="w-5 h-5" />
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Entities Found Chips */}
              {scanResult.has_pii && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Presidio Entities Detected
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {scanResult.entities.map((entity, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-red-500/10 border border-red-500/20 text-red-300 text-xs font-mono rounded flex items-center gap-2"
                      >
                        {entity.type}
                        <span className="opacity-50">| {(entity.score * 100).toFixed(0)}%</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Main Text Display */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {showRawJson ? 'API Response Body' : 'Output Payload'}
                </label>

                {showRawJson ? (
                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 font-mono text-xs text-green-400 overflow-x-auto whitespace-pre">
                    {JSON.stringify(scanResult, null, 2)}
                  </div>
                ) : (
                  <div
                    className={`p-4 rounded-lg border font-mono text-sm whitespace-pre-wrap leading-relaxed ${
                      sanitizeMode && scanResult.has_pii
                        ? 'bg-amber-900/10 border-amber-500/20 text-slate-200'
                        : 'bg-slate-900 border-slate-700 text-slate-400'
                    }`}
                  >
                    {sanitizeMode ? scanResult.sanitized_text : inputText}
                  </div>
                )}
              </div>

              {/* Analysis */}
              {!scanResult.has_pii ? (
                <div className="text-sm text-slate-500 italic">
                  No sensitive entities found by Presidio model en_core_web_lg.
                </div>
              ) : (
                <div className="bg-slate-900/50 p-3 rounded border border-slate-800">
                  <div className="flex items-center gap-2 mb-1">
                    <Terminal className="w-3 h-3 text-cyan-500" />
                    <span className="text-xs font-bold text-slate-400">Backend Log</span>
                  </div>
                  <p className="text-xs text-slate-400 font-mono">{scanResult.riskAnalysis}</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col items-center justify-center text-center space-y-4 border-dashed">
            <Lock className="w-16 h-16 text-slate-700" />
            <div>
              <h3 className="text-lg font-semibold text-slate-300">DLP Backend Standby</h3>
              <p className="text-slate-500 max-w-xs mx-auto mt-2 text-sm">
                Waiting for text input to route to{' '}
                <code className="text-cyan-500">presidio_analyzer.py</code>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
