import React, { useState } from 'react';
import { ShadowAgent, RiskLevel } from '../types';
import { analyzeShadowAgentRisk } from '../services/geminiService';
import { Search, ShieldAlert, CheckCircle, Ban, Loader2, Info } from 'lucide-react';

const mockAgents: ShadowAgent[] = [
  {
    id: '1',
    name: 'MoltBot',
    source: 'Open Source (GitHub)',
    detectedAt: '2023-10-27 14:30',
    riskLevel: RiskLevel.CRITICAL,
    status: 'Active',
    installedEndpoints: 12,
    description:
      'An autonomous agent framework capable of executing shell commands. High risk of remote code execution if compromised.',
  },
  {
    id: '2',
    name: 'ClawdBot',
    source: 'Unknown / Third Party',
    detectedAt: '2023-10-26 09:15',
    riskLevel: RiskLevel.HIGH,
    status: 'Quarantined',
    installedEndpoints: 3,
    description:
      'A desktop assistant that records screen activity to provide context awareness. Significant privacy and SOX compliance risk.',
  },
  {
    id: '3',
    name: 'DevHelper-Pro',
    source: 'Vendor Signed',
    detectedAt: '2023-10-25 11:00',
    riskLevel: RiskLevel.LOW,
    status: 'Approved',
    installedEndpoints: 45,
    description: 'Approved coding assistant with disabled telemetry.',
  },
];

export const AgentScanner: React.FC = () => {
  const [agents] = useState<ShadowAgent[]>(mockAgents);
  const [selectedAgent, setSelectedAgent] = useState<ShadowAgent | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = async (agent: ShadowAgent) => {
    setSelectedAgent(agent);
    setAiAnalysis('');
    setIsAnalyzing(true);
    const analysis = await analyzeShadowAgentRisk(agent.name, agent.description);
    setAiAnalysis(analysis);
    setIsAnalyzing(false);
  };

  const getRiskColor = (risk: RiskLevel) => {
    switch (risk) {
      case RiskLevel.CRITICAL:
        return 'text-red-500 bg-red-500/10 border-red-500/20';
      case RiskLevel.HIGH:
        return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case RiskLevel.MEDIUM:
        return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
      case RiskLevel.LOW:
        return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      default:
        return 'text-green-500 bg-green-500/10 border-green-500/20';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-8rem)]">
      {/* List Section */}
      <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col shadow-xl">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50 backdrop-blur">
          <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
            <Search className="w-5 h-5 text-cyan-500" />
            Detected Agents
          </h2>
          <span className="text-xs bg-cyan-900/30 text-cyan-400 px-2 py-1 rounded-full border border-cyan-800/50">
            Scanning Network...
          </span>
        </div>

        <div className="overflow-y-auto flex-1 p-4 space-y-3">
          {agents.map((agent) => (
            <div
              key={agent.id}
              onClick={() => handleAnalyze(agent)}
              className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-lg group ${
                selectedAgent?.id === agent.id
                  ? 'bg-cyan-950/20 border-cyan-500/50'
                  : 'bg-slate-800/30 border-slate-700/50 hover:bg-slate-800 hover:border-slate-600'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg ${selectedAgent?.id === agent.id ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-700/50 text-slate-400'}`}
                  >
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-200">{agent.name}</h3>
                    <p className="text-xs text-slate-500">{agent.source}</p>
                  </div>
                </div>
                <span
                  className={`px-2 py-1 rounded text-xs font-bold border ${getRiskColor(agent.riskLevel)}`}
                >
                  {agent.riskLevel}
                </span>
              </div>

              <div className="flex justify-between items-center mt-3 pl-12">
                <div className="text-xs text-slate-400 font-mono">
                  Endpoints: <span className="text-slate-200">{agent.installedEndpoints}</span>
                </div>
                <div className="flex gap-2">
                  {agent.status === 'Active' && (
                    <span className="text-xs text-amber-400 flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" /> Active
                    </span>
                  )}
                  {agent.status === 'Quarantined' && (
                    <span className="text-xs text-red-400 flex items-center gap-1">
                      <Ban className="w-3 h-3" /> Quarantined
                    </span>
                  )}
                  {agent.status === 'Approved' && (
                    <span className="text-xs text-green-400 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Approved
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail & AI Analysis Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl flex flex-col">
        {selectedAgent ? (
          <>
            <div className="mb-6 pb-6 border-b border-slate-800">
              <h3 className="text-xl font-bold text-white mb-2">{selectedAgent.name}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{selectedAgent.description}</p>
            </div>

            <div className="flex-1 overflow-y-auto">
              <h4 className="text-sm font-semibold text-cyan-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></div>
                Gemini Risk Analysis
              </h4>

              {isAnalyzing ? (
                <div className="flex flex-col items-center justify-center py-10 text-slate-500 space-y-3">
                  <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
                  <span className="text-sm">Generating threat model...</span>
                </div>
              ) : (
                <div className="bg-slate-950/50 p-4 rounded-lg border border-slate-800">
                  <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                    {aiAnalysis || 'Click the agent to run a risk analysis.'}
                  </p>
                </div>
              )}

              <div className="mt-6 space-y-3">
                <button className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/50 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
                  <Ban className="w-4 h-4" /> Quarantine Globally
                </button>
                <button className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 py-2 rounded-lg font-medium transition-colors">
                  Whitelist Agent
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-4">
            <Info className="w-12 h-12 opacity-20" />
            <p>Select a Shadow AI agent to analyze risks.</p>
          </div>
        )}
      </div>
    </div>
  );
};
