import React from 'react';
import { ViewState } from '../types';
import {
  ShieldAlert,
  LayoutDashboard,
  ScanEye,
  LockKeyhole,
  Network,
  Box,
  Bot,
  DatabaseZap,
  BookOpen,
} from 'lucide-react';

interface SidebarProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView }) => {
  const navItems = [
    { id: ViewState.DASHBOARD, label: 'Overview', icon: LayoutDashboard },
    { id: ViewState.AUTO_INVESTIGATOR, label: 'S1 Auto-Investigator', icon: Bot },
    { id: ViewState.FEITH_MIGRATION, label: 'Data Intelligence (Feith)', icon: DatabaseZap },
    { id: ViewState.ARCHITECTURE, label: 'System Architecture', icon: Network },
    { id: ViewState.AGENT_SCANNER, label: 'Shadow AI Scanner', icon: ScanEye },
    { id: ViewState.DLP_SANDBOX, label: 'DLP & Sanitization', icon: LockKeyhole },
    { id: ViewState.EXTENSION_SETUP, label: 'Endpoint Agents', icon: Box },
  ];

  return (
    <div className="w-64 bg-slate-900 border-r border-slate-800 h-screen flex flex-col fixed left-0 top-0 z-50">
      <div className="p-6 flex items-center gap-3">
        <ShieldAlert className="w-8 h-8 text-cyan-500" />
        <span className="text-xl font-bold tracking-tight text-slate-100">
          Blackbox
          <br />
          Sentinel
        </span>
      </div>

      <div className="px-6 mb-2">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Modules</p>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onChangeView(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
              currentView === item.id
                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium text-sm">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="px-4 mb-4">
        <button
          onClick={() => onChangeView(ViewState.SETUP_GUIDE)}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border border-slate-700 transition-all duration-200 ${
            currentView === ViewState.SETUP_GUIDE
              ? 'bg-purple-900/30 text-purple-400 border-purple-500/50'
              : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-5 h-5" />
          <span className="font-medium text-sm">Installation Guide</span>
        </button>
      </div>

      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-800/50 rounded-lg p-3 text-xs text-slate-400 border border-slate-700/50">
          <p className="font-semibold text-slate-300 mb-2">DGX Cluster Status</p>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span>
              GPU: <strong>Online (4/8)</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-purple-500"></span>
            <span>
              Model: <strong>Llama-3.1</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
