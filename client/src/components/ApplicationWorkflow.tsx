import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  Users2, 
  Terminal, 
  GitBranch, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles,
  Zap,
  Code2,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

type Step = {
  id: string
  stepNum: string
  tagline: string
  title: string
  description: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  badge: string
}

const STEPS: Step[] = [
  {
    id: 'profile',
    stepNum: '01',
    tagline: 'Precision Profiling',
    title: 'Vector Skill & Role Ingestion',
    description: 'Set your primary stack, preferred hackathon tracks, and role specialization (AI Systems, Smart Contracts, Full Stack, UI). Our engine generates multi-dimensional compatibility vectors.',
    icon: Cpu,
    badge: 'Multi-Vector Input',
  },
  {
    id: 'squad',
    stepNum: '02',
    tagline: 'Algorithmic Discovery',
    title: 'Complementary Squad Formation',
    description: 'Eliminate duplicate roles and awkward cold outreach. The matchmaking algorithm assembles balanced 3-4 person squads where skills mutually reinforce the hackathon project brief.',
    icon: Users2,
    badge: '100% Balanced Roster',
  },
  {
    id: 'workspace',
    stepNum: '03',
    tagline: 'Instant Hack Workspace',
    title: 'Live Collaborative Monaco Room',
    description: 'Zero setup friction. Jump into an encrypted collaborative Monaco editor with real-time cursor broadcast, persistent team chat, and live shared file tree.',
    icon: Terminal,
    badge: 'Sub-15ms Socket Sync',
  },
  {
    id: 'github',
    stepNum: '04',
    tagline: 'Continuous Delivery',
    title: 'Direct GitHub Sync & Submission',
    description: 'Link your GitHub repo in one click. Push branch updates, record commits directly inside the workspace, and generate submission-ready project summaries for judges.',
    icon: GitBranch,
    badge: 'Automated Pipeline',
  },
]

export default function ApplicationWorkflow() {
  const [activeStep, setActiveStep] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)

  useEffect(() => {
    if (!isAutoPlaying) return
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % STEPS.length)
    }, 4500)
    return () => clearInterval(timer)
  }, [isAutoPlaying])

  const current = STEPS[activeStep]

  return (
    <div className="w-full">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-14">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-medium text-indigo-400 mb-3">
          <Sparkles size={12} />
          <span>The End-to-End Execution Pipeline</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
          How HackathonBuddy powers your victory.
        </h2>
        <p className="text-gray-400 text-sm sm:text-base mt-3 leading-relaxed">
          From solo builder to a fully assembled, code-ready squad in under 5 minutes.
        </p>
      </div>

      {/* Stepper Navigation bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {STEPS.map((step, idx) => {
          const isActive = idx === activeStep
          const IconComponent = step.icon
          return (
            <button
              key={step.id}
              onClick={() => {
                setActiveStep(idx)
                setIsAutoPlaying(false)
              }}
              className={`p-4 rounded-xl text-left border transition-all relative overflow-hidden group ${
                isActive
                  ? 'bg-[#12141f] border-indigo-500/50 shadow-sm'
                  : 'bg-[#0d0e14] border-white/[0.06] hover:border-white/[0.12] hover:bg-[#10121a]'
              }`}
            >
              {/* Active top highlight bar */}
              {isActive && (
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-500 via-sky-400 to-indigo-500" />
              )}

              <div className="flex items-center justify-between mb-2">
                <span className={`text-[10px] font-mono font-bold tracking-wider ${
                  isActive ? 'text-indigo-400' : 'text-gray-400'
                }`}>
                  {step.stepNum}
                </span>
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                  isActive ? 'bg-indigo-600 text-white' : 'bg-white/[0.04] text-gray-400 group-hover:text-gray-300'
                }`}>
                  <IconComponent size={14} />
                </div>
              </div>

              <div className="text-xs font-semibold text-white truncate">{step.title}</div>
              <div className="text-[10px] text-gray-400 mt-0.5">{step.tagline}</div>
            </button>
          )
        })}
      </div>

      {/* Interactive Pipeline Showcase Card */}
      <div className="card p-6 md:p-8 bg-[#0e1017] border-white/[0.08] relative overflow-hidden">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          {/* Left: Step Explainer */}
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
              <span>{current.badge}</span>
            </div>

            <h3 className="text-2xl font-bold text-white tracking-tight">
              {current.title}
            </h3>

            <p className="text-sm text-gray-400 leading-relaxed">
              {current.description}
            </p>

            <div className="pt-2 flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
                <CheckCircle2 size={14} />
                <span>Zero Latency</span>
              </div>
              <div className="flex items-center gap-1.5 text-sky-400 font-medium">
                <ShieldCheck size={14} />
                <span>Automated Verification</span>
              </div>
            </div>
          </div>

          {/* Right: Dynamic Visual Mockup per step */}
          <div className="lg:col-span-7">
            <div className="rounded-xl bg-[#090a0f] border border-white/[0.08] p-5 shadow-inner">
              {activeStep === 0 && (
                /* Step 1 Visual: Skill Vector Profiling */
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                      <span className="text-xs font-semibold text-white">Hacker Skill Vector Assessment</span>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                      Vectors Calibrated
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.04]">
                      <div className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">Target Track</div>
                      <div className="font-semibold text-white">Autonomous Agents & Web3</div>
                      <div className="text-[11px] text-gray-400 mt-1">ETHGlobal • London 2026</div>
                    </div>
                    <div className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.04]">
                      <div className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">Primary Role</div>
                      <div className="font-semibold text-indigo-400">Systems & Protocol Engineer</div>
                      <div className="text-[11px] text-gray-400 mt-1">Concurrency, Distributed State</div>
                    </div>
                  </div>

                  {/* Skills radar meters */}
                  <div className="space-y-2 pt-1">
                    {[
                      { name: 'Rust & Tokio Architecture', score: '96%', width: '96%', color: 'bg-indigo-500' },
                      { name: 'Solidity / EVM Contracts', score: '91%', width: '91%', color: 'bg-sky-400' },
                      { name: 'Real-time WebSocket Sync', score: '94%', width: '94%', color: 'bg-emerald-400' },
                    ].map((item, i) => (
                      <div key={i} className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-gray-300 font-medium">{item.name}</span>
                          <span className="font-mono text-gray-400">{item.score}</span>
                        </div>
                        <div className="h-1.5 w-full bg-white/[0.06] rounded-full overflow-hidden">
                          <div className={`h-full ${item.color} rounded-full transition-all duration-700`} style={{ width: item.width }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeStep === 1 && (
                /* Step 2 Visual: Complementary Squad Matrix */
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-xs font-semibold text-white">Squad Composition Matrix (4/4)</span>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                      Zero Skill Overlap
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    {[
                      { role: 'Team Lead & Pitch', name: 'Elena Rostova', stack: 'Solidity, Pitch, Tokenomics', color: 'border-l-indigo-500' },
                      { role: 'Frontend Architect', name: 'Marcus Vance', stack: 'Next.js 15, Tailwind, WebGL', color: 'border-l-sky-400' },
                      { role: 'AI Agent Protocols', name: 'Kenji Sato', stack: 'LangChain, OpenAI API, Python', color: 'border-l-emerald-400' },
                      { role: 'Systems & Consensus', name: 'Devon Blair', stack: 'Rust, Tokio, Zero Knowledge', color: 'border-l-amber-400' },
                    ].map((member, i) => (
                      <div key={i} className={`p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04] border-l-2 ${member.color}`}>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[10px] uppercase font-bold text-gray-400">{member.role}</span>
                          <span className="text-[9px] text-emerald-400 font-mono">Matched</span>
                        </div>
                        <div className="font-semibold text-white text-xs">{member.name}</div>
                        <div className="text-[10px] text-gray-400 truncate mt-0.5">{member.stack}</div>
                      </div>
                    ))}
                  </div>

                  <div className="p-2.5 rounded-lg bg-emerald-950/20 border border-emerald-500/30 flex items-center justify-between text-xs">
                    <span className="text-gray-300 font-medium">Squad Completeness Score</span>
                    <span className="text-emerald-400 font-mono font-bold">100% Ready to Build</span>
                  </div>
                </div>
              )}

              {activeStep === 2 && (
                /* Step 3 Visual: Monaco Collaborative Workspace */
                <div className="space-y-3 font-mono text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-white/[0.06] text-[10px] text-gray-400">
                    <div className="flex items-center gap-2">
                      <Terminal size={12} className="text-indigo-400" />
                      <span>workspace / src / coordinator.ts</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-indigo-400 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                        Elena (Cursor L14)
                      </span>
                      <span className="text-sky-400 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                        Marcus (Cursor L22)
                      </span>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-[#07080c] text-[11px] leading-relaxed text-gray-300 space-y-1">
                    <p className="text-gray-400">// Monaco Multi-peer Session • Active WebSockets</p>
                    <p><span className="text-purple-400">export async function</span> <span className="text-blue-400">orchestrateSubmission</span>(squad: Squad) &#123;</p>
                    <p className="pl-4 text-gray-400">// Live socket peer state verified</p>
                    <p className="pl-4 text-emerald-400">const ready = await squad.allPeersOnline();</p>
                    <p className="pl-4 text-yellow-300">if (ready) return compileProjectBundle(squad.repo);</p>
                    <p>&#125;</p>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-gray-400 pt-1">
                    <span>Latency: 11ms (US-East)</span>
                    <span className="text-emerald-400">Synced: 4/4 connected</span>
                  </div>
                </div>
              )}

              {activeStep === 3 && (
                /* Step 4 Visual: GitHub & Submission */
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                    <div className="flex items-center gap-2">
                      <GitBranch size={14} className="text-emerald-400" />
                      <span className="text-xs font-semibold text-white">Automated GitHub Release Pipeline</span>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                      Judge-Ready
                    </span>
                  </div>

                  <div className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.04] space-y-2 text-xs">
                    <div className="flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-2 font-mono text-gray-200">
                        <GitBranch size={13} className="text-indigo-400" />
                        <span>github.com/hackathon-squad/autonomous-mesh</span>
                      </div>
                      <span className="text-emerald-400 font-mono text-[10px]">Synced</span>
                    </div>
                    <div className="text-[11px] text-gray-400">
                      Latest commit <span className="font-mono text-gray-300">#4a92fc1</span> — "Final demo build ready for ETHGlobal submission"
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="p-2.5 rounded-lg bg-[#07080c] border border-white/[0.04]">
                      <div className="text-[9px] uppercase font-bold text-gray-400">Commits</div>
                      <div className="text-base font-bold font-mono text-white mt-0.5">34</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#07080c] border border-white/[0.04]">
                      <div className="text-[9px] uppercase font-bold text-gray-400">Branches</div>
                      <div className="text-base font-bold font-mono text-white mt-0.5">4</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#07080c] border border-white/[0.04]">
                      <div className="text-[9px] uppercase font-bold text-gray-400">Build Status</div>
                      <div className="text-base font-bold font-mono text-emerald-400 mt-0.5">Passing</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
