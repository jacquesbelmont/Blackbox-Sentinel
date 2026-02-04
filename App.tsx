import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { AgentScanner } from './components/AgentScanner';
import { DlpSimulator } from './components/DlpSimulator';
import { ArchitectureView } from './components/ArchitectureView';
import { ExtensionDownload } from './components/ExtensionDownload';
import { AutoInvestigator } from './components/AutoInvestigator';
import { FeithMigrator } from './components/FeithMigrator';
import { SetupGuide } from './components/SetupGuide';
import { ViewState } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.DASHBOARD);

  const renderContent = () => {
    switch (currentView) {
      case ViewState.DASHBOARD:
        return <Dashboard />;
      case ViewState.AGENT_SCANNER:
        return <AgentScanner />;
      case ViewState.DLP_SANDBOX:
        return <DlpSimulator />;
      case ViewState.ARCHITECTURE:
        return <ArchitectureView />;
      case ViewState.EXTENSION_SETUP:
        return <ExtensionDownload />;
      case ViewState.AUTO_INVESTIGATOR:
        return <AutoInvestigator />;
      case ViewState.FEITH_MIGRATION:
        // Pass the navigation function to allow linking to SetupGuide
        return <FeithMigrator onNavigate={setCurrentView} />;
      case ViewState.SETUP_GUIDE:
        return <SetupGuide />;
      default:
        return <Dashboard />;
    }
  };

  const getHeaderTitle = () => {
      switch(currentView) {
          case ViewState.DASHBOARD: return 'Governance Command Center';
          case ViewState.AGENT_SCANNER: return 'Module 1: Shadow AI Detection';
          case ViewState.DLP_SANDBOX: return 'Module 1: AI DLP Engine';
          case ViewState.ARCHITECTURE: return 'Platform Architecture';
          case ViewState.EXTENSION_SETUP: return 'Agent Deployment';
          case ViewState.AUTO_INVESTIGATOR: return 'Module 2: SecOps Automation';
          case ViewState.FEITH_MIGRATION: return 'Module 3: Data Intelligence';
          case ViewState.SETUP_GUIDE: return 'Platform Configuration & Setup';
          default: return 'Blackbox Sentinel';
      }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans">
      <Sidebar currentView={currentView} onChangeView={setCurrentView} />
      
      <main className="pl-64">
        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-8 bg-slate-900/50 backdrop-blur sticky top-0 z-10">
          <h1 className="text-lg font-semibold text-slate-100">
            {getHeaderTitle()}
          </h1>
          
          <div className="flex items-center gap-4">
             <div className="text-right hidden md:block">
                <p className="text-sm font-medium text-slate-200">Security Ops</p>
                <p className="text-xs text-slate-500">DGX Admin</p>
             </div>
             <div className="w-8 h-8 rounded-full bg-cyan-600 border border-cyan-400 flex items-center justify-center font-bold text-xs shadow-[0_0_10px_rgba(8,145,178,0.5)]">
                AI
             </div>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
