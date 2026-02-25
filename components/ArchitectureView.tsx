import React from 'react';
import { Server, Shield, Globe, Database, ArrowRight, Laptop, Lock } from 'lucide-react';

export const ArchitectureView: React.FC = () => {
  return (
    <div className="space-y-8 animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 shadow-xl">
        <h2 className="text-2xl font-bold text-slate-100 mb-2">
          System Architecture: "In-Flow" Protection
        </h2>
        <p className="text-slate-400 mb-8 max-w-3xl">
          ShadowGuard intercepts browser traffic before it reaches AI providers (OpenAI, Anthropic).
          Data is routed through our local Python backend utilizing Microsoft Presidio for real-time
          PII detection and sanitization.
        </p>

        {/* Diagram Container */}
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-6 p-10 bg-slate-950/50 rounded-2xl border border-slate-800 overflow-hidden">
          {/* Background Grid */}
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: 'radial-gradient(#22d3ee 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          ></div>

          {/* Node 1: Employee */}
          <div className="relative z-10 flex flex-col items-center gap-3 text-center w-48">
            <div className="w-20 h-20 bg-slate-800 rounded-2xl border border-slate-600 flex items-center justify-center shadow-lg">
              <Laptop className="w-10 h-10 text-slate-300" />
            </div>
            <div>
              <h3 className="font-bold text-slate-200">Employee Browser</h3>
              <p className="text-xs text-slate-500">ChatGPT / Claude</p>
            </div>
          </div>

          <ArrowRight className="text-slate-600 w-8 h-8 hidden md:block" />

          {/* Node 2: Chrome Extension */}
          <div className="relative z-10 flex flex-col items-center gap-3 text-center w-48">
            <div className="w-20 h-20 bg-cyan-950/30 rounded-2xl border border-cyan-500/50 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.2)]">
              <Globe className="w-10 h-10 text-cyan-400" />
            </div>
            <div>
              <h3 className="font-bold text-cyan-400">Chrome Extension</h3>
              <p className="text-xs text-slate-500">Intercepts & Injects</p>
            </div>
          </div>

          <ArrowRight className="text-slate-600 w-8 h-8 hidden md:block" />

          {/* Node 3: Backend API */}
          <div className="relative z-10 flex flex-col items-center gap-3 text-center w-48">
            <div className="w-20 h-20 bg-indigo-950/30 rounded-2xl border border-indigo-500/50 flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.2)]">
              <Server className="w-10 h-10 text-indigo-400" />
            </div>
            <div className="absolute -top-3 -right-3 bg-indigo-600 text-[10px] font-bold px-2 py-0.5 rounded-full text-white shadow-lg">
              Python/FastAPI
            </div>
            <div>
              <h3 className="font-bold text-indigo-400">DLP Backend</h3>
              <p className="text-xs text-slate-500">Microsoft Presidio Engine</p>
            </div>
          </div>

          <ArrowRight className="text-slate-600 w-8 h-8 hidden md:block" />

          {/* Node 4: Admin Dashboard */}
          <div className="relative z-10 flex flex-col items-center gap-3 text-center w-48">
            <div className="w-20 h-20 bg-slate-800 rounded-2xl border border-slate-600 flex items-center justify-center shadow-lg">
              <Database className="w-10 h-10 text-slate-300" />
            </div>
            <div>
              <h3 className="font-bold text-slate-200">Admin Dashboard</h3>
              <p className="text-xs text-slate-500">Audit Logs & Stats</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-green-500" />
            Detection Capabilities
          </h3>
          <ul className="space-y-3">
            <li className="flex items-center gap-3 text-slate-400 bg-slate-800/50 p-2 rounded">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400"></div>
              <span className="flex-1">HIPAA (Medical License, Conditions)</span>
              <span className="text-xs bg-slate-900 px-2 py-1 rounded border border-slate-700">
                Regex + NLP
              </span>
            </li>
            <li className="flex items-center gap-3 text-slate-400 bg-slate-800/50 p-2 rounded">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400"></div>
              <span className="flex-1">Financial (Credit Cards, IBAN)</span>
              <span className="text-xs bg-slate-900 px-2 py-1 rounded border border-slate-700">
                Checksum
              </span>
            </li>
            <li className="flex items-center gap-3 text-slate-400 bg-slate-800/50 p-2 rounded">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400"></div>
              <span className="flex-1">PII (SSN, Phone, Email)</span>
              <span className="text-xs bg-slate-900 px-2 py-1 rounded border border-slate-700">
                Presidio NER
              </span>
            </li>
          </ul>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
            <Lock className="w-5 h-5 text-amber-500" />
            Privacy Design
          </h3>
          <p className="text-sm text-slate-400 mb-4 leading-relaxed">
            This architecture ensures <strong>Zero-Trust</strong> implementation. The Python backend
            runs locally within the corporate intranet. No sensitive data leaves the perimeter until
            it has been sanitized by the Presidio engine.
          </p>
          <div className="p-3 bg-amber-950/20 border border-amber-900/30 rounded-lg">
            <p className="text-xs text-amber-200">
              <strong>Current Status:</strong> POC Mode. Using simulated Gemini backend to
              demonstrate Presidio logic.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
