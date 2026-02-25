import React from 'react';
import { type LucideIcon } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Activity, ShieldCheck, DatabaseZap, Bot } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string;
  subValue: string;
  icon: LucideIcon;
  color: string;
  bg: string;
}

const mockData = [
  { name: '08:00', riskScore: 20 },
  { name: '10:00', riskScore: 45 },
  { name: '12:00', riskScore: 30 },
  { name: '14:00', riskScore: 80 },
  { name: '16:00', riskScore: 55 },
  { name: '18:00', riskScore: 35 },
];

export const Dashboard: React.FC = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard
          title="Module 1: AI DLP"
          value="89 Threats"
          subValue="Blocked Today (7.1%)"
          icon={ShieldCheck}
          color="text-red-500"
          bg="bg-red-500/10"
        />
        <StatsCard
          title="Module 2: SecOps"
          value="4.2 Hours"
          subValue="Saved via Automation"
          icon={Bot}
          color="text-cyan-500"
          bg="bg-cyan-500/10"
        />
        <StatsCard
          title="Module 3: Data Migration"
          value="45k Records"
          subValue="91.6% Success Rate"
          icon={DatabaseZap}
          color="text-purple-500"
          bg="bg-purple-500/10"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
          <h3 className="text-lg font-semibold text-slate-100 mb-6 flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-500" />
            Platform Activity (24h)
          </h3>
          {/* Fixed height container to prevent Recharts width(-1) error */}
          <div style={{ width: '100%', height: 300, minHeight: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockData}>
                <defs>
                  <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    color: '#f1f5f9',
                  }}
                  itemStyle={{ color: '#22d3ee' }}
                />
                <Area
                  type="monotone"
                  dataKey="riskScore"
                  stroke="#06b6d4"
                  fillOpacity={1}
                  fill="url(#colorRisk)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl flex flex-col">
          <h3 className="text-lg font-semibold text-slate-100 mb-4">System Health</h3>
          <div className="space-y-4 flex-1">
            <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700/50">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-slate-400">DGX Load</span>
                <span className="text-xs font-bold text-green-400">78%</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-1.5">
                <div className="bg-green-500 h-1.5 rounded-full" style={{ width: '78%' }}></div>
              </div>
            </div>

            <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700/50">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-slate-400">Presidio Latency</span>
                <span className="text-xs font-bold text-cyan-400">45ms</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-1.5">
                <div className="bg-cyan-500 h-1.5 rounded-full" style={{ width: '15%' }}></div>
              </div>
            </div>

            <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700/50">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-slate-400">Feith Queue</span>
                <span className="text-xs font-bold text-purple-400">3,656 Pending</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-1.5">
                <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: '45%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatsCard = ({ title, value, subValue, icon: Icon, color, bg }: StatsCardProps) => (
  <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg hover:border-slate-700 transition-colors">
    <div className="flex items-start justify-between mb-4">
      <div>
        <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-slate-100">{value}</h3>
      </div>
      <div className={`p-3 rounded-lg ${bg}`}>
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
    </div>
    <p className="text-slate-500 text-xs font-mono">{subValue}</p>
  </div>
);
