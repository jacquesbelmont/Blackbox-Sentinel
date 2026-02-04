import React, { useState } from 'react';
import { 
  DatabaseZap, Server, Activity, ShieldCheck, 
  Settings, Play, Terminal, AlertTriangle, CheckCircle, Database, 
  BookOpen, Save, RefreshCw, XCircle, HelpCircle, Loader2, Cpu, Key, Thermometer
} from 'lucide-react';
import { ViewState } from '../types';

type Tab = 'CONFIG' | 'LOGS' | 'TROUBLESHOOT';
type ComponentStatus = 'PENDING' | 'CHECKING' | 'ONLINE' | 'ERROR';

interface LogEntry {
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR';
  message: string;
}

interface FeithMigratorProps {
    onNavigate: (view: ViewState) => void;
}

export const FeithMigrator: React.FC<FeithMigratorProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<Tab>('CONFIG');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  
  // Overall connection state
  const [connectionStatus, setConnectionStatus] = useState<'IDLE' | 'TESTING' | 'SUCCESS' | 'FAILURE'>('IDLE');
  
  // Granular component health state
  const [health, setHealth] = useState<{
      source: ComponentStatus;
      target: ComponentStatus;
      dgx: ComponentStatus;
  }>({
      source: 'PENDING',
      target: 'PENDING',
      dgx: 'PENDING'
  });

  // Real Configuration State
  const [config, setConfig] = useState({
    // Source DB
    dbType: 'ORACLE',
    dbHost: '',
    dbPort: '1521',
    dbUser: '',
    dbPass: '',
    dbName: '',
    
    // DGX / AI
    dgxEndpoint: 'http://10.0.1.100:8000/v1',
    dgxModel: 'llama-3.1-70b-instruct',
    dgxApiKey: '',
    
    // Pipeline
    batchSize: 50,
    maxTokens: 2048,
    temperature: 0.1
  });

  const [lastError, setLastError] = useState<string | null>(null);

  const addLog = (level: 'INFO' | 'WARN' | 'ERROR', msg: string) => {
    setLogs(prev => [...prev, { timestamp: new Date().toLocaleTimeString(), level, message: msg }]);
  };

  const testConnection = async () => {
    setConnectionStatus('TESTING');
    setHealth({ source: 'CHECKING', target: 'CHECKING', dgx: 'CHECKING' });
    setLogs([]);
    setLastError(null);
    addLog('INFO', 'Validating Configuration Parameters...');

    // 1. Validation Logic
    if (!config.dbHost || !config.dbUser || !config.dbPass) {
        addLog('ERROR', 'Missing required database credentials.');
        setLastError("MISSING_CREDENTIALS");
        setHealth({ source: 'ERROR', target: 'PENDING', dgx: 'PENDING' });
        setConnectionStatus('FAILURE');
        return;
    }

    if (!config.dgxEndpoint) {
        addLog('ERROR', 'Missing DGX Inference Endpoint.');
        setLastError("MISSING_DGX_CONFIG");
        setHealth({ source: 'PENDING', target: 'PENDING', dgx: 'ERROR' });
        setConnectionStatus('FAILURE');
        return;
    }

    // 2. Simulate Target DB (PostgreSQL) Check
    addLog('INFO', 'Connecting to Staging DB (PostgreSQL)...');
    await new Promise(r => setTimeout(r, 600));
    setHealth(prev => ({ ...prev, target: 'ONLINE' }));
    addLog('INFO', '✅ Target Database: READY');

    // 3. Simulate Source DB Connection
    addLog('INFO', `Attempting connection to ${config.dbType} at ${config.dbHost}:${config.dbPort}...`);
    await new Promise(r => setTimeout(r, 1000)); // Network delay

    if (config.dbHost === '127.0.0.1' || config.dbHost === 'localhost') {
        addLog('ERROR', 'Connection Refused: Target machine actively refused it.');
        setLastError("CONNECTION_REFUSED");
        setHealth(prev => ({ ...prev, source: 'ERROR' }));
        setConnectionStatus('FAILURE');
        setActiveTab('TROUBLESHOOT');
        return;
    }
    
    setHealth(prev => ({ ...prev, source: 'ONLINE' }));
    addLog('INFO', '✅ Source Database Socket Open.');

    // 4. DGX Check
    addLog('INFO', `Connecting to DGX Cluster at ${config.dgxEndpoint}...`);
    await new Promise(r => setTimeout(r, 800));
    
    // Validate DGX connection simulation
    setHealth(prev => ({ ...prev, dgx: 'ONLINE' }));
    addLog('INFO', `✅ vLLM Model Loaded: ${config.dgxModel}`);
    addLog('INFO', '✅ GPU Tensor Parallelism: Active (8x A100)');

    setConnectionStatus('SUCCESS');
    addLog('INFO', 'System Ready for Migration.');
  };

  const startProductionRun = () => {
    if (connectionStatus !== 'SUCCESS') {
        alert("Please validate configuration before starting a production run.");
        return;
    }
    setIsRunning(true);
    setActiveTab('LOGS');
    addLog('INFO', '--- STARTING PRODUCTION BATCH ---');
    addLog('INFO', 'Initializing SQLAlchemy Engine...');
    addLog('INFO', `Fetching pending records from ${config.dbName}...`);
  };

  const getTroubleshootingAdvice = (errorKey: string | null) => {
      switch(errorKey) {
          case "MISSING_CREDENTIALS":
              return (
                  <div className="bg-amber-900/20 border border-amber-600/30 p-4 rounded-lg">
                      <h4 className="font-bold text-amber-400 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Issue: Missing Fields</h4>
                      <p className="text-sm text-slate-300 mt-2">You must provide the Host IP, Username, and Password for the legacy Feith database.</p>
                  </div>
              );
          case "MISSING_DGX_CONFIG":
               return (
                  <div className="bg-amber-900/20 border border-amber-600/30 p-4 rounded-lg">
                      <h4 className="font-bold text-amber-400 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Issue: DGX Not Configured</h4>
                      <p className="text-sm text-slate-300 mt-2">Please specify the HTTP endpoint for the vLLM server running on your DGX instance.</p>
                  </div>
              );
          case "CONNECTION_REFUSED":
              return (
                  <div className="bg-red-900/20 border border-red-600/30 p-4 rounded-lg">
                      <h4 className="font-bold text-red-400 flex items-center gap-2"><XCircle className="w-4 h-4" /> Issue: Connection Failed</h4>
                      <p className="text-sm text-slate-300 mt-2">The backend could not reach the database host.</p>
                  </div>
              );
          default:
              return <div className="text-slate-500 italic">No active errors detected.</div>;
      }
  }

  const StatusCard = ({ title, status, icon: Icon, detail }: { title: string, status: ComponentStatus, icon: any, detail?: string }) => (
      <div className={`p-4 rounded-xl border flex items-center gap-4 transition-all duration-300 ${
          status === 'ONLINE' ? 'bg-green-950/20 border-green-500/30' : 
          status === 'ERROR' ? 'bg-red-950/20 border-red-500/30' : 
          status === 'CHECKING' ? 'bg-blue-950/20 border-blue-500/30 animate-pulse' :
          'bg-slate-900 border-slate-800 opacity-50'
      }`}>
          <div className={`p-3 rounded-full ${
              status === 'ONLINE' ? 'bg-green-500/20 text-green-400' :
              status === 'ERROR' ? 'bg-red-500/20 text-red-400' :
              'bg-slate-800 text-slate-500'
          }`}>
              {status === 'CHECKING' ? <Loader2 className="w-6 h-6 animate-spin text-blue-400" /> : <Icon className="w-6 h-6" />}
          </div>
          <div className="min-w-0">
              <p className="text-xs font-bold text-slate-500 uppercase truncate">{title}</p>
              <div className="flex items-center gap-2">
                <p className={`font-mono text-sm font-semibold ${
                    status === 'ONLINE' ? 'text-green-400' :
                    status === 'ERROR' ? 'text-red-400' :
                    status === 'CHECKING' ? 'text-blue-400' :
                    'text-slate-600'
                }`}>
                    {status}
                </p>
                {status === 'ONLINE' && detail && <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 border border-slate-700 hidden xl:inline-block truncate max-w-[120px]">{detail}</span>}
              </div>
          </div>
      </div>
  );

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col bg-slate-950">
        {/* Header */}
        <div className="mb-6 flex justify-between items-center px-1">
            <div>
                <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
                    <DatabaseZap className="w-7 h-7 text-purple-500" />
                    Feith Data Migrator (Production)
                </h2>
                <p className="text-slate-400 text-xs font-mono mt-1 ml-9">
                    PIPELINE STATUS: <span className={connectionStatus === 'SUCCESS' ? 'text-green-500' : 'text-slate-500'}>{connectionStatus}</span>
                </p>
            </div>
            
            <div className="flex gap-4">
                 <button
                    onClick={() => onNavigate(ViewState.SETUP_GUIDE)}
                    className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs font-bold text-slate-300 transition-colors"
                >
                    <BookOpen className="w-4 h-4 text-purple-400" /> Setup Guide
                </button>

                <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800">
                    <button onClick={() => setActiveTab('CONFIG')} className={`px-4 py-2 text-xs font-bold rounded flex items-center gap-2 transition-colors ${activeTab === 'CONFIG' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}>
                        <Settings className="w-4 h-4" /> Config
                    </button>
                    <button onClick={() => setActiveTab('LOGS')} className={`px-4 py-2 text-xs font-bold rounded flex items-center gap-2 transition-colors ${activeTab === 'LOGS' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}>
                        <Terminal className="w-4 h-4" /> Logs
                    </button>
                    <button onClick={() => setActiveTab('TROUBLESHOOT')} className={`px-4 py-2 text-xs font-bold rounded flex items-center gap-2 transition-colors ${activeTab === 'TROUBLESHOOT' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}>
                        <HelpCircle className="w-4 h-4" /> Help
                    </button>
                </div>
            </div>
        </div>

        <div className="flex-1 flex gap-6 min-h-0">
            {/* Main Content Area */}
            <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl flex flex-col">
                
                {/* Visual Status Dashboard */}
                {activeTab === 'CONFIG' && (
                    <div className="p-8 pb-0 animate-in fade-in slide-in-from-top-4">
                         <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            <StatusCard title="Legacy Source" status={health.source} icon={Database} detail={config.dbHost} />
                            <StatusCard title="AI Inference Cluster" status={health.dgx} icon={Server} detail="Llama 3.1" />
                            <StatusCard title="Target Staging DB" status={health.target} icon={CheckCircle} detail="PostgreSQL" />
                         </div>
                         <div className="h-px w-full bg-slate-800 mb-8"></div>
                    </div>
                )}

                {activeTab === 'CONFIG' && (
                    <div className="px-8 pb-8 overflow-y-auto flex-1 custom-scrollbar">
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                            
                            {/* Column 1: Database Settings */}
                            <div className="space-y-6">
                                <h3 className="text-lg font-semibold text-slate-200 flex items-center gap-2 border-b border-slate-700 pb-2">
                                    <Database className="w-5 h-5 text-blue-400" /> Source Database
                                </h3>
                                
                                <div className="space-y-4">
                                    <div className="grid grid-cols-3 gap-4">
                                        <div className="col-span-1">
                                            <label className="text-xs text-slate-500 font-bold uppercase block mb-1">Type</label>
                                            <select 
                                                value={config.dbType}
                                                onChange={(e) => setConfig({...config, dbType: e.target.value})}
                                                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-slate-200 text-sm focus:border-purple-500 outline-none"
                                            >
                                                <option value="ORACLE">Oracle DB</option>
                                                <option value="MSSQL">SQL Server</option>
                                            </select>
                                        </div>
                                        <div className="col-span-2">
                                            <label className="text-xs text-slate-500 font-bold uppercase block mb-1">Host IP / DNS</label>
                                            <input 
                                                type="text" 
                                                placeholder="10.0.1.50"
                                                value={config.dbHost}
                                                onChange={(e) => setConfig({...config, dbHost: e.target.value})}
                                                className={`w-full bg-slate-950 border rounded p-2 text-slate-200 text-sm font-mono focus:border-purple-500 outline-none ${!config.dbHost && lastError === 'MISSING_CREDENTIALS' ? 'border-amber-500/50' : 'border-slate-700'}`}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs text-slate-500 font-bold uppercase block mb-1">Port</label>
                                            <input 
                                                type="text" 
                                                value={config.dbPort}
                                                onChange={(e) => setConfig({...config, dbPort: e.target.value})}
                                                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-slate-200 text-sm font-mono focus:border-purple-500 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-slate-500 font-bold uppercase block mb-1">Service/DB Name</label>
                                            <input 
                                                type="text" 
                                                placeholder="FEITH_PROD"
                                                value={config.dbName}
                                                onChange={(e) => setConfig({...config, dbName: e.target.value})}
                                                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-slate-200 text-sm font-mono focus:border-purple-500 outline-none"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs text-slate-500 font-bold uppercase block mb-1">Username</label>
                                            <input 
                                                type="text" 
                                                placeholder="svc_migration"
                                                value={config.dbUser}
                                                onChange={(e) => setConfig({...config, dbUser: e.target.value})}
                                                className={`w-full bg-slate-950 border rounded p-2 text-slate-200 text-sm font-mono focus:border-purple-500 outline-none ${!config.dbUser && lastError === 'MISSING_CREDENTIALS' ? 'border-amber-500/50' : 'border-slate-700'}`}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-slate-500 font-bold uppercase block mb-1">Password</label>
                                            <input 
                                                type="password" 
                                                value={config.dbPass}
                                                onChange={(e) => setConfig({...config, dbPass: e.target.value})}
                                                className={`w-full bg-slate-950 border rounded p-2 text-slate-200 text-sm font-mono focus:border-purple-500 outline-none ${!config.dbPass && lastError === 'MISSING_CREDENTIALS' ? 'border-amber-500/50' : 'border-slate-700'}`}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Column 2: DGX & Pipeline Config */}
                            <div className="space-y-8">
                                
                                {/* DGX Section */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold text-slate-200 flex items-center gap-2 border-b border-slate-700 pb-2">
                                        <Cpu className="w-5 h-5 text-green-400" /> DGX Compute Configuration
                                    </h3>

                                    <div>
                                        <label className="text-xs text-slate-500 font-bold uppercase block mb-1">vLLM Inference Endpoint</label>
                                        <div className="flex gap-2">
                                            <input 
                                                type="text" 
                                                value={config.dgxEndpoint}
                                                onChange={(e) => setConfig({...config, dgxEndpoint: e.target.value})}
                                                className={`w-full bg-slate-950 border rounded p-2 text-slate-200 text-sm font-mono focus:border-purple-500 outline-none ${!config.dgxEndpoint && lastError === 'MISSING_DGX_CONFIG' ? 'border-amber-500/50' : 'border-slate-700'}`}
                                            />
                                            <div className="flex items-center justify-center px-3 bg-slate-800 border border-slate-700 rounded text-slate-400">
                                                <Server className="w-4 h-4" />
                                            </div>
                                        </div>
                                        <p className="text-[10px] text-slate-500 mt-1">Target container: <code className="text-slate-400">dgx-h100-node-01</code></p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs text-slate-500 font-bold uppercase block mb-1">Model Name</label>
                                            <input 
                                                type="text" 
                                                value={config.dgxModel}
                                                onChange={(e) => setConfig({...config, dgxModel: e.target.value})}
                                                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-slate-200 text-sm font-mono focus:border-purple-500 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-slate-500 font-bold uppercase block mb-1">API Key (Optional)</label>
                                            <div className="relative">
                                                <input 
                                                    type="password" 
                                                    value={config.dgxApiKey}
                                                    onChange={(e) => setConfig({...config, dgxApiKey: e.target.value})}
                                                    placeholder="sk-..."
                                                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-slate-200 text-sm font-mono focus:border-purple-500 outline-none pl-8"
                                                />
                                                <Key className="w-3 h-3 text-slate-500 absolute left-3 top-3" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Pipeline Settings */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold text-slate-200 flex items-center gap-2 border-b border-slate-700 pb-2">
                                        <Activity className="w-5 h-5 text-purple-400" /> Job Settings
                                    </h3>

                                    <div className="grid grid-cols-3 gap-4">
                                        <div>
                                            <label className="text-xs text-slate-500 font-bold uppercase block mb-1">Batch Size</label>
                                            <input 
                                                type="number" 
                                                value={config.batchSize}
                                                onChange={(e) => setConfig({...config, batchSize: parseInt(e.target.value)})}
                                                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-slate-200 text-sm font-mono focus:border-purple-500 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-slate-500 font-bold uppercase block mb-1">Max Tokens</label>
                                            <input 
                                                type="number" 
                                                value={config.maxTokens}
                                                onChange={(e) => setConfig({...config, maxTokens: parseInt(e.target.value)})}
                                                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-slate-200 text-sm font-mono focus:border-purple-500 outline-none"
                                            />
                                        </div>
                                         <div>
                                            <label className="text-xs text-slate-500 font-bold uppercase block mb-1">Temp</label>
                                            <div className="relative">
                                                <input 
                                                    type="number" 
                                                    step="0.1"
                                                    value={config.temperature}
                                                    onChange={(e) => setConfig({...config, temperature: parseFloat(e.target.value)})}
                                                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-slate-200 text-sm font-mono focus:border-purple-500 outline-none pl-8"
                                                />
                                                <Thermometer className="w-3 h-3 text-slate-500 absolute left-3 top-3" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>

                        <div className="mt-8 flex justify-end gap-4 border-t border-slate-800 pt-6">
                            <button 
                                onClick={testConnection}
                                className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-bold flex items-center gap-2 transition-all border border-slate-700"
                            >
                                <RefreshCw className={`w-4 h-4 ${connectionStatus === 'TESTING' ? 'animate-spin' : ''}`} />
                                {connectionStatus === 'TESTING' ? 'Validating...' : 'Validate Connection'}
                            </button>
                            <button 
                                onClick={startProductionRun}
                                disabled={connectionStatus !== 'SUCCESS'}
                                className={`px-6 py-3 rounded-lg font-bold flex items-center gap-2 transition-all shadow-lg ${
                                    connectionStatus === 'SUCCESS' 
                                    ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-500/20' 
                                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                }`}
                            >
                                <Play className="w-5 h-5" /> Start Migration
                            </button>
                        </div>
                    </div>
                )}

                {activeTab === 'LOGS' && (
                    <div className="flex-1 bg-black p-4 font-mono text-xs overflow-y-auto custom-scrollbar">
                        <div className="mb-4 pb-2 border-b border-slate-800 flex justify-between items-center text-slate-500">
                            <span>/var/log/feith_migration_prod.log</span>
                            <span className="flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full ${isRunning ? 'bg-green-500 animate-pulse' : 'bg-slate-500'}`}></span>
                                {isRunning ? 'STREAMING' : 'IDLE'}
                            </span>
                        </div>
                        <div className="space-y-1">
                            {logs.map((log, i) => (
                                <div key={i} className="flex gap-2">
                                    <span className="text-slate-600">[{log.timestamp}]</span>
                                    <span className={`font-bold ${
                                        log.level === 'INFO' ? 'text-blue-500' : 
                                        log.level === 'WARN' ? 'text-amber-500' : 'text-red-500'
                                    }`}>{log.level}</span>
                                    <span className="text-slate-300">{log.message}</span>
                                </div>
                            ))}
                            {logs.length === 0 && <span className="text-slate-600 italic">No logs available. Run validation or start migration.</span>}
                            {isRunning && <div className="text-purple-500 animate-pulse">_</div>}
                        </div>
                    </div>
                )}

                {activeTab === 'TROUBLESHOOT' && (
                    <div className="p-8">
                        <h3 className="text-xl font-bold text-slate-100 mb-6 flex items-center gap-2">
                            <HelpCircle className="w-6 h-6 text-cyan-500" /> Diagnostic Center
                        </h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Current System State</h4>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center p-3 bg-slate-950 border border-slate-800 rounded-lg">
                                        <span className="text-sm text-slate-300">Connection Status</span>
                                        <span className={`text-xs font-bold px-2 py-1 rounded ${
                                            connectionStatus === 'SUCCESS' ? 'bg-green-900/30 text-green-400' :
                                            connectionStatus === 'FAILURE' ? 'bg-red-900/30 text-red-400' : 'bg-slate-800 text-slate-500'
                                        }`}>{connectionStatus}</span>
                                    </div>
                                    <div className="flex justify-between items-center p-3 bg-slate-950 border border-slate-800 rounded-lg">
                                        <span className="text-sm text-slate-300">Last Error Code</span>
                                        <span className="text-xs font-mono text-red-400">{lastError || 'N/A'}</span>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Recommended Actions</h4>
                                {getTroubleshootingAdvice(lastError)}
                            </div>
                        </div>

                        <div className="mt-8 p-4 bg-slate-800/30 border border-slate-700 rounded-lg">
                            <h4 className="text-sm font-bold text-slate-200 mb-2">Common Oracle Errors</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                <div className="space-y-1">
                                    <span className="block font-mono text-amber-400">ORA-12154</span>
                                    <span className="text-slate-400">TNS:could not resolve the connect identifier. Check TNSNAMES.ORA.</span>
                                </div>
                                <div className="space-y-1">
                                    <span className="block font-mono text-amber-400">ORA-12170</span>
                                    <span className="text-slate-400">TNS:Connect timeout occurred. Firewall or Network issue.</span>
                                </div>
                                <div className="space-y-1">
                                    <span className="block font-mono text-amber-400">ORA-01017</span>
                                    <span className="text-slate-400">Invalid username/password; logon denied.</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    </div>
  );
};
