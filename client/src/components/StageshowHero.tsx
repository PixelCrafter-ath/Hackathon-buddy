import React from 'react'
import { Stage, Window, Bar, Text, Badge, Avatar, Facepile, type Act } from '../stageshow'
import { Users, Code2, Sparkles, Check, GitCommit, ArrowRight, Terminal } from 'lucide-react'

type Teammate = {
  id: string
  name: string
  role: string
  avatarColor: string
  avatarUrl: string
  initials: string
}

type HeroState = {
  invited: boolean
  accepted: boolean
  activeTab: 'matches' | 'workspace'
  commitCount: number
}

const INITIAL_TEAM: Teammate[] = [
  {
    id: '1',
    name: 'Elena Rostova',
    role: 'Smart Contracts',
    avatarColor: '#6366f1',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80',
    initials: 'ER',
  },
  {
    id: '2',
    name: 'Marcus Vance',
    role: 'Full-Stack UI',
    avatarColor: '#38bdf8',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80',
    initials: 'MV',
  },
  {
    id: '3',
    name: 'Kenji Sato',
    role: 'Agent Protocols',
    avatarColor: '#10b981',
    avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=160&q=80',
    initials: 'KS',
  },
]

const NEW_MEMBER: Teammate = {
  id: '4',
  name: 'Devon Blair',
  role: 'Rust / Distributed Systems',
  avatarColor: '#f59e0b',
  avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=160&q=80',
  initials: 'DB',
}

const initial: HeroState = {
  invited: false,
  accepted: false,
  activeTab: 'matches',
  commitCount: 14,
}

const POSTER: HeroState = {
  invited: true,
  accepted: true,
  activeTab: 'matches',
  commitCount: 15,
}

async function runChoreography(a: Act<HeroState>) {
  await a.wait(800)
  
  // 1. Hover towards the invite button
  await a.to('invite-btn')
  await a.wait(400)
  
  // 2. Click invite
  await a.click('invite-btn')
  a.put({ invited: true })
  await a.wait(600)
  
  // 3. Accepted animation: Devon accepts invite and joins squad
  a.put({ accepted: true, commitCount: 15 })
  await a.wait(2600)
  
  // 4. Smooth reset
  a.put({ invited: false, accepted: false, commitCount: 14 })
  await a.wait(800)
}

export default function StageshowHero() {
  return (
    <div className="w-full flex justify-center py-2 select-none">
      <Stage<HeroState>
        width={960}
        height={480}
        compact={{ below: 620, width: 340, height: 500 }}
        theme="dark"
        initial={initial}
        poster={POSTER}
        script={runChoreography}
        className="w-full max-w-[960px] rounded-3xl border border-white/[0.1] shadow-[0_24px_80px_rgba(0,0,0,0.65)] overflow-hidden bg-[#0a0b10]"
      >
        {(state, _rect, layout) => {
          const isCompact = layout === 'compact'
          const team = state.accepted ? [...INITIAL_TEAM, NEW_MEMBER] : INITIAL_TEAM

          const sidebarContent = (
            <div className="flex flex-col h-full bg-[#0d0e15] border-r border-white/[0.06] p-3 text-xs text-gray-300">
              {/* Event Badge */}
              <div className="pb-3 border-b border-white/[0.06]">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">ETHGlobal 2026</span>
                </div>
                <div className="font-semibold text-white truncate">Agentic Mesh Network</div>
                <div className="text-[11px] text-gray-400 mt-0.5">Track: Autonomous AI</div>
              </div>

              {/* Squad members */}
              <div className="py-3 flex-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                    Squad ({team.length}/4)
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-medium ${
                    state.accepted 
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                      : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                  }`}>
                    {state.accepted ? 'Squad Ready' : '1 Seat Open'}
                  </span>
                </div>

                <div className="space-y-1.5">
                  {team.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-md bg-white/[0.02] border border-white/[0.04] transition-all"
                    >
                      <img
                        src={m.avatarUrl}
                        alt={m.name}
                        className="w-6 h-6 rounded-full object-cover border border-white/15 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-white text-[11px] font-medium truncate">{m.name}</div>
                        <div className="text-[9px] text-gray-400 truncate">{m.role}</div>
                      </div>
                    </div>
                  ))}

                  {!state.accepted && (
                    <div className="flex items-center gap-2 px-2 py-1.5 rounded-md border border-dashed border-white/[0.1] text-gray-400">
                      <div className="w-5 h-5 rounded-full border border-dashed border-gray-600 flex items-center justify-center text-[10px] text-gray-400">
                        +
                      </div>
                      <span className="text-[11px] italic">Seeking Rust Dev...</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Repo status */}
              <div className="pt-2 border-t border-white/[0.06] text-[10px] text-gray-400 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <GitCommit size={13} className="text-indigo-400" />
                  <span>git: main</span>
                </div>
                <span className="font-mono text-gray-300">{state.commitCount} commits</span>
              </div>
            </div>
          )

          return (
            <Window
              url="hackathonbuddy.dev/squads/autonomous-mesh"
              className="w-full h-full text-left"
              sidebar={isCompact ? undefined : sidebarContent}
              sidebarWidth={220}
            >
              <div className="p-4 flex flex-col h-full bg-[#0a0b10] text-gray-200">
                {/* Stage Header */}
                <div className="flex items-center justify-between pb-3 border-b border-white/[0.06] mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white">Algorithmic Match Radar</span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                        Vector Skill Match
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Recommended candidate for your open Distributed Systems slot
                    </p>
                  </div>
                </div>

                {/* Main Hero Card: Top Candidate */}
                <div className={`rounded-xl border transition-all duration-300 p-3.5 mb-3 ${
                  state.accepted
                    ? 'bg-emerald-950/20 border-emerald-500/40'
                    : 'bg-[#11131c] border-white/[0.08]'
                }`}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <img
                        src={NEW_MEMBER.avatarUrl}
                        alt={NEW_MEMBER.name}
                        className="w-11 h-11 rounded-xl object-cover border border-white/20 shadow-sm shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-sm text-white">{NEW_MEMBER.name}</span>
                          <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-white/[0.06] text-gray-300">
                            Remote (UTC-5)
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">{NEW_MEMBER.role}</p>

                        <div className="flex flex-wrap items-center gap-1.5 mt-2">
                          {['Rust', 'Tokio', 'WASM', 'Zero Knowledge'].map((sk) => (
                            <span
                              key={sk}
                              className="text-[10px] px-2 py-0.5 rounded-md bg-white/[0.04] text-gray-300 border border-white/[0.06]"
                            >
                              {sk}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Match Score & Action */}
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="flex items-baseline gap-1">
                        <span className="text-base font-bold text-emerald-400 font-mono">98%</span>
                        <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Match</span>
                      </div>

                      <button
                        data-target="invite-btn"
                        className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
                          state.accepted
                            ? 'bg-emerald-600 text-white cursor-default'
                            : state.invited
                            ? 'bg-indigo-600 text-white'
                            : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm'
                        }`}
                      >
                        {state.accepted ? (
                          <>
                            <Check size={13} />
                            Joined Squad
                          </>
                        ) : state.invited ? (
                          <>Connecting...</>
                        ) : (
                          <>
                            <span>Invite Teammate</span>
                            <ArrowRight size={12} />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Secondary Preview: Live Collaborative Terminal */}
                <div className="flex-1 rounded-xl bg-[#0d0e14] border border-white/[0.06] p-3 font-mono text-[11px] flex flex-col justify-between overflow-hidden">
                  <div className="flex items-center justify-between pb-2 border-b border-white/[0.04] text-gray-400 text-[10px]">
                    <div className="flex items-center gap-2">
                      <Terminal size={12} className="text-indigo-400" />
                      <span>mesh-node / src / consensus.rs</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-400 text-[9px] flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-ping" />
                        Live Sync
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1 text-gray-300 pt-2 text-[11px] leading-relaxed">
                    <p className="text-gray-500">// Real-time state synchronized across all 4 teammates</p>
                    <p>
                      <span className="text-purple-400">pub async fn</span>{' '}
                      <span className="text-blue-400">coordinate_peers</span>(squad: &Squad) -&gt; Result&lt;()&gt; &#123;
                    </p>
                    <p className="pl-4 text-gray-300">
                      <span className="text-gray-500">// Connected:</span> Elena, Marcus, Kenji
                      {state.accepted && <span className="text-emerald-400">, Devon</span>}
                    </p>
                    <p className="pl-4 text-emerald-400">
                      broadcast_peer_ready(&squad.id, Status::{state.accepted ? 'ReadyToShip' : 'WaitingForRoster'}).await?;
                    </p>
                    <p>&#125;</p>
                  </div>

                  <div className="pt-2 text-[10px] text-gray-400 flex items-center justify-between border-t border-white/[0.04]">
                    <span>Monaco Realtime Engine</span>
                    <span>Branch: eth-global-final</span>
                  </div>
                </div>
              </div>
            </Window>
          )
        }}
      </Stage>
    </div>
  )
}
