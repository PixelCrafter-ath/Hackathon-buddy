import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import StageshowHero from '../components/StageshowHero';
import ApplicationWorkflow from '../components/ApplicationWorkflow';
import {
  Reveal,
  ScrollScrub,
  ScrollParallax,
  CountUp,
  ScrollProgressBar,
} from '../components/MotionPrimitives';
import {
  Users2,
  GitBranch,
  Terminal,
  Trophy,
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Cpu,
  ShieldCheck,
  MessageSquare,
  Menu,
  X,
  Play,
  GitCommit,
  Check,
} from 'lucide-react';

const STACK_TOOLS = [
  { name: 'GitHub', dot: '#10b981' },
  { name: 'Monaco Editor', dot: '#38bdf8' },
  { name: 'React 18', dot: '#61dafb' },
  { name: 'Next.js 15', dot: '#ffffff' },
  { name: 'Rust', dot: '#f97316' },
  { name: 'Python', dot: '#facc15' },
  { name: 'TypeScript', dot: '#3b82f6' },
  { name: 'Solidity', dot: '#a855f7' },
  { name: 'Docker', dot: '#0ea5e9' },
  { name: 'Socket.IO', dot: '#10b981' },
  { name: 'Tailwind CSS', dot: '#38bdf8' },
  { name: 'OpenAI', dot: '#a855f7' },
];

const HERO_DECK_CARDS = [
  {
    id: 'ai',
    title: 'Kenji Sato',
    subtitle: 'AI & Agent Protocols',
    match: '97% Match',
    gradient: 'from-violet-600 via-purple-600 to-indigo-700',
    glow: 'shadow-purple-500/20',
    rotate: '-rotate-[10deg] translate-y-8',
    zIndex: 'z-10',
    tags: ['Python', 'LangGraph', 'RAG'],
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&q=80',
    location: 'Tokyo • UTC+9',
  },
  {
    id: 'frontend',
    title: 'Marcus Vance',
    subtitle: 'Full-Stack & Motion',
    match: '95% Match',
    gradient: 'from-rose-500 via-pink-500 to-orange-400',
    glow: 'shadow-rose-500/20',
    rotate: '-rotate-[4.5deg] translate-y-3',
    zIndex: 'z-20',
    tags: ['React', 'Tailwind', 'WebGL'],
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80',
    location: 'SF • UTC-8',
  },
  {
    id: 'core',
    title: 'Squad Core',
    subtitle: 'CyberMesh • 4/4 Ready',
    match: '99% Sync',
    gradient: 'from-cyan-500 via-sky-500 to-indigo-600',
    glow: 'shadow-sky-500/30',
    rotate: 'rotate-0 -translate-y-2',
    zIndex: 'z-30',
    tags: ['Monaco Live', 'GitHub Sync'],
    featured: true,
    squadAvatars: [
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=120&q=80',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=120&q=80',
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
    ],
  },
  {
    id: 'systems',
    title: 'Devon Blair',
    subtitle: 'Rust & Distributed',
    match: '98% Match',
    gradient: 'from-emerald-500 via-teal-500 to-cyan-600',
    glow: 'shadow-emerald-500/20',
    rotate: 'rotate-[4.5deg] translate-y-3',
    zIndex: 'z-20',
    tags: ['Rust', 'Tokio', 'WASM'],
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=240&q=80',
    location: 'NYC • UTC-5',
  },
  {
    id: 'web3',
    title: 'Elena Rostova',
    subtitle: 'Smart Contracts & ZK',
    match: '96% Match',
    gradient: 'from-blue-600 via-indigo-600 to-violet-700',
    glow: 'shadow-indigo-500/20',
    rotate: 'rotate-[10deg] translate-y-8',
    zIndex: 'z-10',
    tags: ['Solidity', 'Foundry', 'EVM'],
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&q=80',
    location: 'Berlin • UTC+1',
  },
];

const BENTO_ROLES = [
  {
    code: 'ROLE 01',
    name: 'Vector Matcher',
    desc: 'Pairs complementary builders using skill vectors, track history, and timezone overlap.',
    metric: '98.4%',
    metricLabel: 'role fit',
    glow: 'from-indigo-950/60 via-[#0a0c12] to-[#0a0c12]',
    hoverBorder: 'hover:border-indigo-500/45',
    iconBg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/25 shadow-[0_0_20px_rgba(99,102,241,0.12)]',
    icon: Cpu,
  },
  {
    code: 'ROLE 02',
    name: 'Squad Architect',
    desc: 'Balances 3–4 person teams across Frontend, Systems, AI, and Product so nobody overlaps.',
    metric: '4 / 4',
    metricLabel: 'balanced roster',
    glow: 'from-rose-950/55 via-[#0a0c12] to-[#0a0c12]',
    hoverBorder: 'hover:border-rose-500/45',
    iconBg: 'bg-rose-500/10 text-rose-400 border-rose-500/25 shadow-[0_0_20px_rgba(244,63,94,0.12)]',
    icon: Users2,
  },
  {
    code: 'ROLE 03',
    name: 'Monaco Live Room',
    desc: 'Instant browser IDE with multi-cursor presence, shared file tree, and zero setup.',
    metric: '12ms',
    metricLabel: 'socket sync',
    glow: 'from-sky-950/55 via-[#0a0c12] to-[#0a0c12]',
    hoverBorder: 'hover:border-sky-500/45',
    iconBg: 'bg-sky-500/10 text-sky-400 border-sky-500/25 shadow-[0_0_20px_rgba(56,189,248,0.12)]',
    icon: Terminal,
  },
  {
    code: 'ROLE 04',
    name: 'GitHub Autopilot',
    desc: 'Connect your repo once. Push commits, track branch velocity, and prep judge demos.',
    metric: '1-click',
    metricLabel: 'repo sync',
    glow: 'from-emerald-950/55 via-[#0a0c12] to-[#0a0c12]',
    hoverBorder: 'hover:border-emerald-500/45',
    iconBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25 shadow-[0_0_20px_rgba(16,185,129,0.12)]',
    icon: GitBranch,
  },
  {
    code: 'ROLE 05',
    name: 'Hackathon Radar',
    desc: 'Browse active global hackathons, prize pools, and tracks with live countdowns.',
    metric: '50+',
    metricLabel: 'live events',
    glow: 'from-amber-950/45 via-[#0a0c12] to-[#0a0c12]',
    hoverBorder: 'hover:border-amber-500/45',
    iconBg: 'bg-amber-500/10 text-amber-400 border-amber-500/25 shadow-[0_0_20px_rgba(245,158,11,0.12)]',
    icon: Trophy,
  },
  {
    code: 'ROLE 06',
    name: 'Squad Comms Hub',
    desc: 'Project rooms and encrypted direct messaging built right next to your codebase.',
    metric: '0',
    metricLabel: 'context switches',
    glow: 'from-purple-950/55 via-[#0a0c12] to-[#0a0c12]',
    hoverBorder: 'hover:border-purple-500/45',
    iconBg: 'bg-purple-500/10 text-purple-400 border-purple-500/25 shadow-[0_0_20px_rgba(168,85,247,0.12)]',
    icon: MessageSquare,
  },
];

const INITIAL_APPROVALS = [
  {
    id: 'req-1',
    cmd: 'squad.invite("devon.rs")',
    detail: '98% vector fit • Rust & Tokio',
    status: 'pending',
  },
  {
    id: 'req-2',
    cmd: 'git push origin feat/zk-verifier',
    detail: '4 commits • clean build',
    status: 'pending',
  },
  {
    id: 'req-3',
    cmd: 'monaco.spawn("room-402")',
    detail: '4 squad cursors ready',
    status: 'pending',
  },
];

export default function Landing() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredCard, setHoveredCard] = useState(null);
  const [previewMode, setPreviewMode] = useState('demo');

  const [controls, setControls] = useState({
    vectorGate: true,
    githubVerify: true,
    autoSync: true,
    instantMonaco: false,
  });
  const [approvals, setApprovals] = useState(INITIAL_APPROVALS);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleControl = (key) => {
    setControls((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const approveAll = () => {
    setApprovals((prev) => prev.map((item) => ({ ...item, status: 'approved' })));
  };

  const resetApprovals = () => {
    setApprovals(INITIAL_APPROVALS);
  };

  const allApproved = approvals.every((a) => a.status === 'approved');

  return (
    <div className="min-h-screen bg-[#08090d] text-gray-100 selection:bg-indigo-500/30 selection:text-white relative overflow-x-hidden">
      <ScrollProgressBar />

      {/* Subtle Ambient Background Mesh */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)`,
            backgroundSize: '32px 32px',
          }}
        />
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-gradient-to-b from-indigo-600/15 via-sky-500/5 to-transparent blur-[140px]" />
        <div className="absolute top-[45%] -left-40 w-[500px] h-[500px] bg-indigo-950/30 rounded-full blur-[160px]" />
        <div className="absolute top-[65%] -right-40 w-[500px] h-[500px] bg-sky-950/25 rounded-full blur-[160px]" />
      </div>

      {/* ========================================================= */}
      {/* FLOATING PILL NAVBAR                                      */}
      {/* ========================================================= */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${scrolled
            ? 'py-3 bg-[#08090d]/85 backdrop-blur-xl border-b border-white/[0.06]'
            : 'py-5 bg-transparent'
          }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link to="/" className="flex items-center group shrink-0">
            <img
              src="/hackathonbuddy-banner.png"
              alt="HackathonBuddy — Build Your Squad. Ship Your Vision."
              className="h-10 sm:h-11 w-auto rounded-xl object-contain transition-transform duration-200 group-hover:scale-[1.02]"
            />
          </Link>

          <nav className="hidden md:flex items-center gap-1 nav-pill px-2 py-1.5">
            <a
              href="#top"
              className="px-4 py-1.5 rounded-full text-xs font-medium text-white bg-white/[0.1] transition-colors"
            >
              Home
            </a>
            <a
              href="#roles"
              className="px-4 py-1.5 rounded-full text-xs font-medium text-gray-400 hover:text-white hover:bg-white/[0.05] transition-colors"
            >
              Platform
            </a>
            <a
              href="#controls"
              className="px-4 py-1.5 rounded-full text-xs font-medium text-gray-400 hover:text-white hover:bg-white/[0.05] transition-colors"
            >
              Controls
            </a>
            <a
              href="#preview"
              className="px-4 py-1.5 rounded-full text-xs font-medium text-gray-400 hover:text-white hover:bg-white/[0.05] transition-colors"
            >
              Live Demo
            </a>
            <Link
              to="/hackathons"
              className="px-4 py-1.5 rounded-full text-xs font-medium text-gray-400 hover:text-white hover:bg-white/[0.05] transition-colors"
            >
              Hackathons
            </Link>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/login"
              className="text-xs font-medium text-gray-300 hover:text-white px-3.5 py-2 transition-colors"
            >
              Login
            </Link>
            <Link to="/register" className="btn-pill-white text-xs py-2 px-4 group">
              <span>Get Started</span>
              <ArrowUpRight
                size={14}
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>

          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden w-9 h-9 rounded-xl bg-white/[0.05] border border-white/[0.1] flex items-center justify-center text-gray-300"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden mx-6 mt-3 p-4 rounded-2xl bg-[#0f1118]/95 backdrop-blur-xl border border-white/[0.1] space-y-2 animate-fade-in">
            <a href="#roles" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-sm text-gray-300 hover:bg-white/[0.05]">
              Platform
            </a>
            <a href="#controls" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-sm text-gray-300 hover:bg-white/[0.05]">
              Controls
            </a>
            <a href="#preview" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-sm text-gray-300 hover:bg-white/[0.05]">
              Live Demo
            </a>
            <Link to="/hackathons" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-sm text-gray-300 hover:bg-white/[0.05]">
              Hackathons
            </Link>
            <div className="pt-2 border-t border-white/[0.08] flex gap-2">
              <Link to="/login" className="btn-secondary flex-1 py-2 text-xs">
                Login
              </Link>
              <Link to="/register" className="btn-pill-white flex-1 py-2 text-xs">
                Get Started
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ========================================================= */}
      {/* HERO SECTION (Real Portraits + Scroll-Scrubbed 3D Deck)   */}
      {/* ========================================================= */}
      <section id="top" className="relative pt-14 pb-24 px-6 max-w-7xl mx-auto flex flex-col items-center text-center">
        <Reveal variant="down" duration={600}>
          <div className="relative overflow-hidden inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.1] text-xs text-gray-300 mb-8 shadow-sm">
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent -translate-x-full animate-shimmer pointer-events-none" />
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-semibold text-amber-200/90">Early Access</span>
            <span className="text-gray-600">—</span>
            <span className="text-gray-300">Algorithmic Squads &amp; Live Monaco</span>
          </div>
        </Reveal>

        {/* Floating Presence Cursor 1 (Left) */}
        <div className="hidden lg:block absolute left-10 xl:left-20 top-44 z-20 pointer-events-none">
          <ScrollParallax speed={-0.08} xSpeed={-0.02}>
            <div className="animate-float-slow flex flex-col items-end">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="mb-1 -mr-2 text-teal-400 drop-shadow">
                <path d="M1 1L6 14L8.5 8.5L14 6L1 1Z" fill="currentColor" stroke="#08090d" strokeWidth="1.2" />
              </svg>
              <span className="px-3.5 py-1.5 rounded-full bg-teal-400 text-[#08090d] text-xs font-bold shadow-[0_8px_24px_rgba(45,212,191,0.35)]">
                Elena • Smart Contracts
              </span>
            </div>
          </ScrollParallax>
        </div>

        {/* Floating Presence Cursor 2 (Right) */}
        <div className="hidden lg:block absolute right-10 xl:right-20 top-56 z-20 pointer-events-none">
          <ScrollParallax speed={0.09} xSpeed={0.02}>
            <div className="animate-float-reverse flex flex-col items-start">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="mb-1 -ml-2 text-rose-400 drop-shadow scale-x-[-1]">
                <path d="M1 1L6 14L8.5 8.5L14 6L1 1Z" fill="currentColor" stroke="#08090d" strokeWidth="1.2" />
              </svg>
              <span className="px-3.5 py-1.5 rounded-full bg-rose-400 text-[#08090d] text-xs font-bold shadow-[0_8px_24px_rgba(251,113,133,0.35)]">
                Marcus • Full-Stack UI
              </span>
            </div>
          </ScrollParallax>
        </div>

        {/* Main Editorial Headline */}
        <Reveal variant="up" delay={80} duration={750}>
          <h1 className="text-5xl sm:text-7xl lg:text-[5.25rem] font-extrabold tracking-tight text-white max-w-4xl leading-[1.04] mb-6">
            Build Your Squad.
            <br />
            <span className="font-serif italic font-normal text-indigo-300 pr-2">Ship</span>
            <span className="bg-gradient-to-b from-white via-white to-gray-400 bg-clip-text text-transparent">
              Your Vision.
            </span>
          </h1>
        </Reveal>

        <Reveal variant="up" delay={160} duration={750}>
          <p className="max-w-xl text-sm sm:text-lg text-gray-400 mb-10 leading-relaxed font-normal">
            Join a high-signal builder network where squads form in minutes — match by complementary vector skills, code live in Monaco, and sync straight to GitHub.
          </p>
        </Reveal>

        <Reveal variant="up" delay={240} duration={750}>
          <div className="flex flex-col sm:flex-row items-center gap-3.5 mb-14 w-full sm:w-auto z-20">
            <Link to="/register" className="btn-pill-white py-3.5 px-7 text-sm w-full sm:w-auto group">
              <span>Find Your Teammates</span>
              <ArrowUpRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
            <a
              href="#preview"
              className="btn-secondary rounded-full py-3.5 px-7 text-sm w-full sm:w-auto border-white/[0.12] hover:bg-white/[0.08]"
            >
              <Play size={14} className="text-indigo-400 fill-indigo-400/20" />
              <span>Watch Interactive Demo</span>
            </a>
          </div>
        </Reveal>

        {/* FANNED 3D CARD SHOWCASE DECK WITH REAL PORTRAITS */}
        <ScrollScrub startScale={0.94} endScale={1} startRotateX={8} endRotateX={0} yRange={[16, -24]} className="w-full max-w-6xl mt-2">
          <div className="relative pt-8 pb-6 px-2">
            <div className="flex lg:grid lg:grid-cols-5 gap-4 lg:gap-0 items-end justify-start lg:justify-center overflow-x-auto lg:overflow-visible pb-6 lg:pb-0 snap-x snap-mandatory custom-scrollbar">
              {HERO_DECK_CARDS.map((card) => {
                const isHovered = hoveredCard === card.id;
                return (
                  <div
                    key={card.id}
                    onMouseEnter={() => setHoveredCard(card.id)}
                    onMouseLeave={() => setHoveredCard(null)}
                    className={`snap-center shrink-0 w-[235px] sm:w-[245px] lg:w-auto lg:-mx-1.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isHovered
                        ? 'lg:-translate-y-7 lg:rotate-0 lg:scale-[1.06] z-40'
                        : `${card.zIndex} lg:${card.rotate}`
                      }`}
                  >
                    <div
                      className={`relative h-[320px] sm:h-[335px] rounded-3xl bg-gradient-to-br ${card.gradient} p-5 flex flex-col justify-between text-left border border-white/25 shadow-2xl ${card.glow} overflow-hidden group cursor-pointer`}
                    >
                      <div className="absolute inset-0 bg-gradient-to-b from-white/15 via-transparent to-black/55 pointer-events-none" />

                      {/* Header */}
                      <div className="relative z-10 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-base font-bold text-white leading-tight truncate">
                            {card.title}
                          </div>
                          <div className="text-[11px] text-white/85 font-medium mt-0.5 truncate">
                            {card.subtitle}
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-black/35 backdrop-blur-md text-[10px] font-mono font-bold text-white border border-white/20 shrink-0">
                          {card.match}
                        </span>
                      </div>

                      {/* Real User Portrait or Squad Stack */}
                      <div className="relative z-10 my-auto flex flex-col items-center justify-center">
                        {card.featured ? (
                          <div className="flex flex-col items-center gap-3">
                            <div className="flex -space-x-3">
                              {card.squadAvatars.map((src, idx) => (
                                <img
                                  key={idx}
                                  src={src}
                                  alt="Squad builder"
                                  className="w-12 h-12 rounded-2xl object-cover border-2 border-white/80 shadow-lg group-hover:scale-105 transition-transform duration-300"
                                />
                              ))}
                            </div>
                            <div className="px-3 py-1 rounded-full bg-black/30 backdrop-blur-md border border-white/20 text-[10px] font-mono text-white/95">
                              ETHGlobal • Room #402
                            </div>
                          </div>
                        ) : (
                          <div className="relative group-hover:scale-105 transition-transform duration-500">
                            <div className="w-28 h-28 rounded-3xl p-1 bg-white/25 backdrop-blur-md border border-white/40 shadow-xl">
                              <img
                                src={card.avatar}
                                alt={card.title}
                                className="w-full h-full rounded-[1.2rem] object-cover"
                              />
                            </div>
                            <span className="absolute -bottom-1.5 -right-1.5 flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#08090d]/90 border border-white/20 text-[9px] font-mono text-emerald-400 shadow">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                              Online
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Footer */}
                      <div className="relative z-10">
                        {card.featured ? (
                          <Link
                            to="/register"
                            className="w-full py-2.5 px-4 rounded-full bg-white text-[#08090d] font-bold text-xs flex items-center justify-between shadow-lg hover:bg-gray-100 transition-colors"
                          >
                            <span>Get Started</span>
                            <span className="w-6 h-6 rounded-full bg-[#d9f99d] text-[#08090d] flex items-center justify-center">
                              <ArrowUpRight size={13} />
                            </span>
                          </Link>
                        ) : (
                          <div>
                            <div className="text-[10px] text-white/75 font-mono mb-2">
                              {card.location}
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {card.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="px-2.5 py-1 rounded-full bg-black/30 backdrop-blur-md text-[10px] font-medium text-white/95 border border-white/15"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </ScrollScrub>
      </section>

      {/* ========================================================= */}
      {/* TOOLS MARQUEE STRIP                                       */}
      {/* ========================================================= */}
      <section className="py-10 border-y border-white/[0.06] bg-[#0b0c12]/60 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center gap-6">
          <div className="shrink-0 text-xs font-medium text-gray-400 md:w-48 text-center md:text-left">
            Works with the stack you already ship in
          </div>
          <div className="relative flex-1 overflow-hidden w-full [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
            <div className="flex gap-3 w-max animate-marquee">
              {[...STACK_TOOLS, ...STACK_TOOLS].map((tool, i) => (
                <div
                  key={`${tool.name}-${i}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.03] border border-white/[0.08] text-xs font-medium text-gray-200 shrink-0"
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: tool.dot }}
                  />
                  <span>{tool.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* DARK-LUXURY ROLE BENTO GRID                               */}
      {/* ========================================================= */}
      <section id="roles" className="py-28 px-6 max-w-7xl mx-auto">
        <Reveal variant="up">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-medium text-gray-300 mb-4">
                  The Platform
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight leading-[1.08]">
                  One role, one mission.
                  <br />
                  <span className="font-serif italic font-normal text-gray-400">Built to ship.</span>
                </h2>
              </div>
              <p className="text-sm text-gray-400 max-w-sm leading-relaxed">
                No bloated social feeds or noisy Discord channels. Every module in HackathonBuddy does one job with zero friction.
              </p>
            </div>
        </Reveal>

            <ScrollScrub startScale={0.96} endScale={1} startRotateX={4} endRotateX={0} yRange={[20, -6]}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {BENTO_ROLES.map((item, idx) => {
                  const IconComp = item.icon;
                  return (
                <Reveal key={item.code} variant="up" delay={idx * 65}>
                  <div
                    className={`group relative h-full rounded-3xl bg-gradient-to-br ${item.glow} border border-white/[0.08] border-t-white/[0.14] ${item.hoverBorder} p-6 overflow-hidden transition-all duration-300 hover:-translate-y-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_20px_50px_rgba(0,0,0,0.5)]`}
                  >
                    <div className="relative z-10 flex flex-col h-full justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-8">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/50 border border-white/[0.08] text-[10px] font-medium text-emerald-400">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            Active
                          </span>
                          <span className="text-[10px] font-mono text-gray-500 tracking-wider">
                            {item.code}
                          </span>
                        </div>

                        <div
                          className={`w-13 h-13 w-12 h-12 rounded-2xl border ${item.iconBg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}
                        >
                          <IconComp size={22} />
                        </div>

                        <h3 className="text-xl font-bold text-white mb-2">{item.name}</h3>
                        <p className="text-xs sm:text-sm text-gray-400 leading-relaxed mb-8">
                          {item.desc}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-white/[0.07] flex items-center justify-between">
                        <div>
                          <span className="text-lg font-bold font-mono text-white">
                            {item.metric}
                          </span>
                          <span className="text-[11px] text-gray-400 ml-2">
                            {item.metricLabel}
                          </span>
                        </div>
                        <Link
                          to="/register"
                          className="w-8 h-8 rounded-full bg-white/[0.05] border border-white/[0.08] group-hover:bg-white text-gray-300 group-hover:text-[#08090d] flex items-center justify-center transition-all duration-200"
                          aria-label={`Explore ${item.name}`}
                        >
                          <ArrowRight size={14} />
                        </Link>
                      </div>
                    </div>
            </div>
          </Reveal>
          );
            })}
        </div>
      </ScrollScrub>
    </section>

      {/* ========================================================= */ }
  {/* COMMAND & PERMISSIONS INSPECTOR (Dark-Luxury Controls)    */ }
  {/* ========================================================= */ }
  <section id="controls" className="py-24 px-6 max-w-7xl mx-auto border-t border-white/[0.06]">
    <ScrollScrub startScale={0.95} endScale={1} startRotateX={5} endRotateX={0} yRange={[24, -8]}>
      <div className="grid lg:grid-cols-12 gap-10 items-center">
        {/* Left: Realistic Command Console */}
        <div className="lg:col-span-6 rounded-3xl bg-[#0b0d13] border border-white/[0.1] border-t-white/[0.18] shadow-[0_24px_70px_rgba(0,0,0,0.65)] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-white/[0.07] bg-white/[0.02] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck size={15} className="text-indigo-400" />
              <span className="text-xs font-mono font-semibold text-gray-200">
                squad.gate --strict
              </span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.05] text-gray-400 border border-white/[0.08]">
              {controls.vectorGate ? 'GATE: STRICT' : 'GATE: OPEN'}
            </span>
          </div>

          <div className="p-5 space-y-2.5">
            {approvals.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#07080c] border border-white/[0.06]"
              >
                <div className="min-w-0">
                  <div className="text-xs font-mono font-medium text-white truncate">
                    {item.cmd}
                  </div>
                  <div className="text-[11px] text-gray-500 mt-0.5">{item.detail}</div>
                </div>
                <span
                  className={`shrink-0 text-[10px] font-mono font-semibold px-2.5 py-1 rounded-md border ${item.status === 'approved'
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                      : 'bg-amber-500/10 text-amber-300 border-amber-500/25'
                    }`}
                >
                  {item.status === 'approved' ? 'APPROVED' : 'WAIT_OK'}
                </span>
              </div>
            ))}
          </div>

          <div className="px-5 py-3.5 border-t border-white/[0.07] bg-white/[0.015] flex items-center justify-between">
            <span className="text-[11px] font-mono text-gray-500">
              {allApproved ? '0 pending actions' : '3 actions awaiting lead sign-off'}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={resetApprovals}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-400 hover:text-white hover:bg-white/[0.06] transition-colors"
              >
                Reset
              </button>
              <button
                onClick={approveAll}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white text-[#08090d] hover:bg-gray-200 text-xs font-semibold transition-colors"
              >
                <span>{allApproved ? 'Approved' : 'Approve All'}</span>
                <kbd className="text-[10px] font-mono opacity-60">⌘↵</kbd>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Crisp Hairline Rule Matrix */}
        <div className="lg:col-span-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-medium text-gray-300 mb-4">
            Squad Governance
          </span>
          <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight leading-[1.08] mb-4">
            Full control before
            <br />
            <span className="font-serif italic font-normal text-gray-400">
              a single line ships.
            </span>
          </h2>
          <p className="text-sm sm:text-base text-gray-400 leading-relaxed mb-8">
            Vector matching, GitHub verification, and Monaco rooms run automatically — while invites and merges stay gated by your rules.
          </p>

          <div className="rounded-2xl border border-white/[0.08] bg-[#0b0d13] divide-y divide-white/[0.06] overflow-hidden">
            {[
              {
                key: 'vectorGate',
                shortcut: '⌘1',
                label: 'Enforce 85%+ vector match threshold',
                sub: 'Filters out overlapping or low-fit requests',
              },
              {
                key: 'githubVerify',
                shortcut: '⌘2',
                label: 'Verify GitHub commit history',
                sub: 'Surfaces real repo activity on candidate cards',
              },
              {
                key: 'autoSync',
                shortcut: '⌘3',
                label: 'Stream branch pushes to squad feed',
                sub: 'Broadcasts commits in real time via Socket.IO',
              },
              {
                key: 'instantMonaco',
                shortcut: '⌘4',
                label: 'Auto-provision Monaco room on lock',
                sub: 'Initializes shared workspace when roster hits 4/4',
              },
            ].map((row) => {
              const active = controls[row.key];
              return (
                <button
                  key={row.key}
                  type="button"
                  onClick={() => toggleControl(row.key)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-white/[0.02] transition-colors text-left"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs sm:text-sm font-semibold text-white">
                        {row.label}
                      </span>
                      <kbd className="hidden sm:inline-block text-[10px] font-mono text-gray-500 bg-white/[0.04] px-1.5 py-0.5 rounded border border-white/[0.06]">
                        {row.shortcut}
                      </kbd>
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">{row.sub}</div>
                  </div>
                  <div
                    className={`w-10 h-5 rounded-full p-0.5 transition-colors duration-200 shrink-0 ${active ? 'bg-emerald-500' : 'bg-white/[0.12]'
                      }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${active ? 'translate-x-5' : 'translate-x-0'
                        }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </ScrollScrub>
  </section>

  {/* ========================================================= */ }
  {/* TELEMETRY BAR                                             */ }
  {/* ========================================================= */ }
  <section className="py-12 px-6 max-w-7xl mx-auto">
    <Reveal variant="up">
      <div className="rounded-3xl bg-[#0b0d13] border border-white/[0.08] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/[0.07]">
        <div className="p-7">
          <div className="text-3xl sm:text-4xl font-extrabold font-mono text-white">
            <CountUp end={3.2} decimals={1} suffix="m" />
          </div>
          <div className="text-xs text-gray-400 mt-1.5">
            Average time from signup to full 4-person squad
          </div>
        </div>
        <div className="p-7">
          <div className="text-3xl sm:text-4xl font-extrabold font-mono text-emerald-400">
            <CountUp end={98.4} decimals={1} suffix="%" />
          </div>
          <div className="text-xs text-gray-400 mt-1.5">
            Complementary role coverage across active teams
          </div>
        </div>
        <div className="p-7">
          <div className="text-3xl sm:text-4xl font-extrabold font-mono text-sky-400">
            <CountUp end={12} decimals={0} suffix="ms" />
          </div>
          <div className="text-xs text-gray-400 mt-1.5">
            Real-time Monaco cursor &amp; socket sync latency
          </div>
        </div>
      </div>
    </Reveal>
  </section>

  {/* ========================================================= */ }
  {/* INTERACTIVE PRODUCT PREVIEW (Full-Width Stageshow)        */ }
  {/* ========================================================= */ }
  <section id="preview" className="py-24 px-6 max-w-7xl mx-auto border-t border-white/[0.06]">
    <Reveal variant="up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-medium text-indigo-400 mb-3">
            <Sparkles size={12} />
            <span>Interactive Product Tour</span>
          </span>
          <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight">
            See the squad engine{' '}
            <span className="font-serif italic font-normal text-indigo-300">in action.</span>
          </h2>
        </div>

        <div className="inline-flex p-1 rounded-full bg-white/[0.04] border border-white/[0.08] self-start">
          <button
            onClick={() => setPreviewMode('demo')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${previewMode === 'demo'
                ? 'bg-white text-[#08090d] shadow'
                : 'text-gray-400 hover:text-white'
              }`}
          >
            Live Choreography
          </button>
          <button
            onClick={() => setPreviewMode('pipeline')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${previewMode === 'pipeline'
                ? 'bg-white text-[#08090d] shadow'
                : 'text-gray-400 hover:text-white'
              }`}
          >
            4-Step Pipeline
          </button>
        </div>
      </div>
    </Reveal>

    <ScrollScrub startScale={0.95} endScale={1} startRotateX={4} endRotateX={0} yRange={[20, -6]}>
      {previewMode === 'demo' ? (
        <StageshowHero />
      ) : (
        <div className="card p-6 sm:p-8 bg-[#0b0d14] border-white/[0.08]">
          <ApplicationWorkflow />
        </div>
      )}
    </ScrollScrub>
  </section>

  {/* ========================================================= */ }
  {/* HIGH-CONTRAST FINAL CTA BANNER                            */ }
  {/* ========================================================= */ }
  <section className="py-20 px-6 max-w-7xl mx-auto">
    <Reveal variant="scale">
      <div className="relative rounded-[2rem] bg-gradient-to-br from-[#fde047] via-[#facc15] to-[#eab308] text-[#08090d] p-10 sm:p-16 text-center overflow-hidden shadow-2xl">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/30 blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] mb-4">
            Your next hackathon, minus the chaos.
          </h2>
          <p className="text-sm sm:text-base text-[#08090d]/80 font-medium mb-8">
            Create your builder profile in 60 seconds, match with verified teammates, and launch into a shared Monaco room.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 bg-[#08090d] hover:bg-black text-white font-semibold px-7 py-3.5 rounded-full text-sm transition-transform active:scale-95 shadow-xl w-full sm:w-auto"
            >
              <span>Create Builder Profile</span>
              <ArrowUpRight size={16} />
            </Link>
            <Link
              to="/hackathons"
              className="inline-flex items-center justify-center gap-2 bg-white/80 hover:bg-white text-[#08090d] font-semibold px-7 py-3.5 rounded-full text-sm transition-colors w-full sm:w-auto"
            >
              <span>Explore Hackathons</span>
            </Link>
          </div>
        </div>
      </div>
    </Reveal>
  </section>

  {/* ========================================================= */ }
  {/* FOOTER                                                    */ }
  {/* ========================================================= */ }
  <footer className="border-t border-white/[0.06] py-10 px-6 bg-[#06070a]">
    <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
      <div className="flex items-center gap-3">
        <img
          src="/hackathonbuddy-banner.png"
          alt="HackathonBuddy"
          className="h-10 w-auto rounded-xl object-contain"
        />
      </div>
      <div className="flex items-center gap-6">
        <a href="#roles" className="hover:text-white transition-colors">Platform</a>
        <a href="#controls" className="hover:text-white transition-colors">Controls</a>
        <Link to="/login" className="hover:text-white transition-colors">Sign In</Link>
        <Link to="/register" className="hover:text-white transition-colors">Register</Link>
      </div>
    </div>
  </footer>
    </div >
  );
}
