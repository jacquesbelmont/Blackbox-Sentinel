import React from 'react';
import { Chrome, Download, CheckCircle, RefreshCw } from 'lucide-react';

export const ExtensionDownload: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
        <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl font-bold text-slate-100">Endpoint Protection Agent</h2>
            <p className="text-slate-400">Deploy the ShadowGuard Browser Extension to monitor and sanitize AI interactions across your organization.</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 shadow-xl flex flex-col md:flex-row items-center gap-8">
            <div className="w-32 h-32 bg-slate-800 rounded-full flex items-center justify-center shrink-0 relative">
                <Chrome className="w-16 h-16 text-slate-200" />
                <div className="absolute bottom-0 right-0 bg-green-500 rounded-full p-2 border-4 border-slate-900">
                    <CheckCircle className="w-4 h-4 text-white" />
                </div>
            </div>
            
            <div className="flex-1 space-y-4 text-center md:text-left">
                <div>
                    <h3 className="text-xl font-bold text-white">ShadowGuard for Chrome (v0.9.1-beta)</h3>
                    <p className="text-sm text-slate-400 mt-1">Supports ChatGPT, Claude, Perplexity, and HuggingChat.</p>
                </div>
                
                <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                    <span className="px-2 py-1 bg-slate-800 rounded text-xs font-mono text-cyan-400 border border-cyan-900/30">manifest_version: 3</span>
                    <span className="px-2 py-1 bg-slate-800 rounded text-xs font-mono text-slate-400">perm: scripting</span>
                    <span className="px-2 py-1 bg-slate-800 rounded text-xs font-mono text-slate-400">perm: storage</span>
                </div>
            </div>

            <div className="flex flex-col gap-3 w-full md:w-auto">
                <button className="bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-cyan-500/20">
                    <Download className="w-5 h-5" />
                    Download .CRX
                </button>
                <button className="text-sm text-slate-400 hover:text-white transition-colors">
                    View Source Code (GitHub)
                </button>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <h4 className="font-semibold text-slate-200 mb-4">Installation Instructions</h4>
                <ol className="list-decimal list-inside space-y-3 text-sm text-slate-400">
                    <li>Download the CRX file above.</li>
                    <li>Navigate to <code className="bg-slate-950 px-1 py-0.5 rounded text-slate-300">chrome://extensions</code></li>
                    <li>Enable "Developer Mode" in top right.</li>
                    <li>Drag and drop the CRX file into the window.</li>
                    <li>Enter your Organization API Key below.</li>
                </ol>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <h4 className="font-semibold text-slate-200 mb-4 flex items-center justify-between">
                    <span>Organization API Key</span>
                    <RefreshCw className="w-4 h-4 text-slate-500 cursor-pointer hover:text-white" />
                </h4>
                <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg flex justify-between items-center mb-4">
                    <code className="text-xs font-mono text-green-400">sk-live-9283-shadow-guard-x8292</code>
                    <button className="text-xs text-slate-500 hover:text-white">Copy</button>
                </div>
                <div className="p-3 bg-amber-900/20 border border-amber-900/30 rounded-lg">
                    <p className="text-xs text-amber-200">
                        <strong>Note:</strong> This key connects the Extension to your local Presidio backend instance.
                    </p>
                </div>
            </div>
        </div>
    </div>
  );
};
