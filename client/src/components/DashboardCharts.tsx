import React, { useState } from 'react';
import { Chart } from '../stageshow';
import { 
  GitCommit, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  Layers, 
  Cpu, 
  Terminal, 
  ShieldCheck, 
  Calendar,
  Sparkles
} from 'lucide-react';

export function CommitVelocityChart() {
  const [timeframe, setTimeframe] = useState<'7d' | '14d'>('7d');

  const data7d = [8, 14, 19, 23, 31, 38, 48];
  const days7d = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today'];

  const data14d = [5, 8, 11, 14, 19, 16, 22, 25, 28, 31, 35, 38, 42, 48];
  const days14d = ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13', 'Today'];

  const currentData = timeframe === '7d' ? data7d : data14d;
  const currentLabels = timeframe === '7d' ? days7d : days14d;

  return (
    <div className="card p-5 bg-[#0f1118] border-white/[0.08] flex flex-col justify-between">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-white">Sprint Commit Velocity</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
              <TrendingUp size={10} />
              +34% this week
            </span>
          </div>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Daily team pushes & code output across all workspace branches
          </p>
        </div>

        {/* Timeframe switcher */}
        <div className="flex items-center bg-[#090a0f] p-0.5 rounded-lg border border-white/[0.06] text-[10px] font-medium">
          <button
            onClick={() => setTimeframe('7d')}
            className={`px-2.5 py-1 rounded-md transition-colors ${
              timeframe === '7d' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            7 Days
          </button>
          <button
            onClick={() => setTimeframe('14d')}
            className={`px-2.5 py-1 rounded-md transition-colors ${
              timeframe === '14d' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            14 Days
          </button>
        </div>
      </div>

      {/* Main Metric Callout */}
      <div className="flex items-baseline gap-3 mb-3">
        <span className="text-3xl font-bold font-mono text-white">48</span>
        <span className="text-xs text-gray-400 font-medium">total commits pushed</span>
        <span className="text-xs text-indigo-400 font-medium ml-auto flex items-center gap-1">
          <GitCommit size={12} />
          Peak: 14 commits (Sat)
        </span>
      </div>

      {/* Chart Visualizer */}
      <div 
        className="w-full py-2 flex justify-center overflow-hidden"
        style={{ '--ss-accent': '#6366f1', '--ss-surface': '#0f1118' } as React.CSSProperties}
      >
        <Chart
          data={currentData}
          kind="line"
          width={440}
          height={110}
          area={true}
          dot={true}
          show={true}
          className="w-full max-w-full"
        />
      </div>

      {/* X-Axis labels */}
      <div className="flex justify-between text-[10px] text-gray-400 font-mono pt-2 border-t border-white/[0.04]">
        {currentLabels.map((lbl, i) => (
          <span key={i}>{lbl}</span>
        ))}
      </div>

      {/* Footer Metrics */}
      <div className="mt-3 pt-3 border-t border-white/[0.04] grid grid-cols-3 gap-2 text-center text-xs">
        <div className="p-2 rounded bg-white/[0.02]">
          <div className="text-[10px] text-gray-400">CI Build Rate</div>
          <div className="text-xs font-bold text-emerald-400 font-mono mt-0.5">100% Passing</div>
        </div>
        <div className="p-2 rounded bg-white/[0.02]">
          <div className="text-[10px] text-gray-400">Avg Lead Time</div>
          <div className="text-xs font-bold text-white font-mono mt-0.5">18 mins</div>
        </div>
        <div className="p-2 rounded bg-white/[0.02]">
          <div className="text-[10px] text-gray-400">Sync Status</div>
          <div className="text-xs font-bold text-sky-400 font-mono mt-0.5">Live to GitHub</div>
        </div>
      </div>
    </div>
  );
}

export function SquadSkillRadar() {
  const categories = [
    { name: 'Frontend & UI', score: 95, stack: 'Next.js 15, Tailwind, Monaco', color: 'bg-indigo-500' },
    { name: 'Distributed Systems', score: 92, stack: 'Rust, Tokio, WebSockets', color: 'bg-sky-400' },
    { name: 'AI & Agent Workflows', score: 88, stack: 'PyTorch, LangChain, Vector DB', color: 'bg-emerald-400' },
    { name: 'Smart Contracts & Web3', score: 90, stack: 'Solidity, Hardhat, EVM', color: 'bg-amber-400' },
  ];

  return (
    <div className="card p-5 bg-[#0f1118] border-white/[0.08] flex flex-col justify-between">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-white">Squad Competency Coverage</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
              Balanced Matrix
            </span>
          </div>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Algorithmic assessment of team readiness for hackathon judging criteria
          </p>
        </div>

        <div className="text-right">
          <div className="text-xl font-bold font-mono text-emerald-400">93%</div>
          <div className="text-[9px] text-gray-400 uppercase font-semibold">Readiness</div>
        </div>
      </div>

      {/* Skill distribution bars */}
      <div className="space-y-3.5 my-2">
        {categories.map((c, i) => (
          <div key={i} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-white text-[11px]">{c.name}</span>
              <span className="font-mono text-gray-300 text-[11px] font-semibold">{c.score}%</span>
            </div>
            <div className="h-2 w-full bg-white/[0.06] rounded-full overflow-hidden">
              <div 
                className={`h-full ${c.color} rounded-full transition-all duration-700`}
                style={{ width: `${c.score}%` }}
              />
            </div>
            <div className="text-[10px] text-gray-400 truncate">{c.stack}</div>
          </div>
        ))}
      </div>

      {/* Bottom Status Card */}
      <div className="mt-4 p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/20 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
          <span className="text-gray-300 text-[11px]">Zero critical role bottlenecks</span>
        </div>
        <span className="text-[10px] font-mono text-emerald-400 font-semibold">Roster Optimized</span>
      </div>
    </div>
  );
}

export function MilestoneTracker() {
  const milestones = [
    { title: 'Project Specification & Roles', status: 'completed', time: 'Day 1' },
    { title: 'Core Engine & Architecture', status: 'completed', time: 'Day 2' },
    { title: 'Monaco Live Collaboration & UI', status: 'in-progress', progress: 75, time: 'Day 3' },
    { title: 'Final Demo Pitch & Video', status: 'pending', time: 'Day 4' },
  ];

  return (
    <div className="card p-5 bg-[#0f1118] border-white/[0.08] mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <Calendar size={16} className="text-indigo-400" />
          <span className="text-sm font-semibold text-white">Hackathon Sprint Milestones</span>
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-amber-500/10 text-amber-300 border border-amber-500/20">
            42h 18m remaining
          </span>
        </div>
        <span className="text-xs text-gray-400">ETHGlobal 2026 Submission Target</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {milestones.map((m, i) => (
          <div 
            key={i} 
            className={`p-3.5 rounded-lg border transition-colors ${
              m.status === 'completed'
                ? 'bg-emerald-950/10 border-emerald-500/30'
                : m.status === 'in-progress'
                ? 'bg-indigo-950/20 border-indigo-500/40'
                : 'bg-white/[0.02] border-white/[0.06]'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">{m.time}</span>
              {m.status === 'completed' && (
                <span className="text-[10px] font-medium text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 size={11} /> Done
                </span>
              )}
              {m.status === 'in-progress' && (
                <span className="text-[10px] font-medium text-indigo-400 flex items-center gap-1">
                  <Sparkles size={11} /> In Progress
                </span>
              )}
              {m.status === 'pending' && (
                <span className="text-[10px] font-medium text-gray-400 flex items-center gap-1">
                  <Clock size={11} /> Pending
                </span>
              )}
            </div>

            <div className="text-xs font-semibold text-white leading-snug mb-2">{m.title}</div>

            {m.status === 'in-progress' && (
              <div className="space-y-1">
                <div className="h-1.5 w-full bg-white/[0.08] rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${m.progress}%` }} />
                </div>
                <div className="text-[10px] text-gray-400 text-right font-mono">{m.progress}% Completed</div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
