import { useEffect, useState } from 'react';
import { projectAPI, matchAPI } from '../services/api';
import UserCard from '../components/UserCard';
import ProjectCard from '../components/ProjectCard';
import { 
  Users2, 
  FolderGit2, 
  Sparkles, 
  Cpu, 
  Target, 
  ShieldCheck, 
  Send, 
  CheckCircle2, 
  Activity,
  Layers
} from 'lucide-react';

export default function Matching() {
  const [tab, setTab] = useState('teammates');
  const [userMatches, setUserMatches] = useState([]);
  const [projectMatches, setProjectMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showJoinModal, setShowJoinModal] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [joinMessage, setJoinMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try {
      const [uRes, pRes] = await Promise.all([matchAPI.getUsers(), matchAPI.getProjects()]);
      setUserMatches(uRes.data);
      setProjectMatches(pRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleJoinClick = (id) => {
    setSelectedProjectId(id);
    setShowJoinModal(true);
  };

  const submitJoinRequest = async () => {
    try {
      setSubmitting(true);
      await projectAPI.join(selectedProjectId, { message: joinMessage });
      setShowJoinModal(false);
      setJoinMessage('');
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to join');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-gray-400">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-4" />
        <p className="text-sm font-medium">Running vector similarity calculations...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 animate-fade-in space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/[0.06]">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-medium text-indigo-400 mb-2">
            <Cpu size={12} />
            <span>Proprietary Matching Engine</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
            Vector Compatibility Radar
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Multi-dimensional matching calibrated by skill overlap, hackathon tracks, and role balance.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-[#090a0f] p-1 rounded-lg border border-white/[0.08]">
            <button
              onClick={() => setTab('teammates')}
              className={`px-4 py-2 rounded-md text-xs font-medium flex items-center gap-2 transition-colors ${
                tab === 'teammates'
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Users2 size={14} />
              <span>Teammates</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                tab === 'teammates' ? 'bg-white/20' : 'bg-white/[0.06]'
              }`}>
                {userMatches.length}
              </span>
            </button>
            <button
              onClick={() => setTab('projects')}
              className={`px-4 py-2 rounded-md text-xs font-medium flex items-center gap-2 transition-colors ${
                tab === 'projects'
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <FolderGit2 size={14} />
              <span>Projects</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                tab === 'projects' ? 'bg-white/20' : 'bg-white/[0.06]'
              }`}>
                {projectMatches.length}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Algorithm Logic & Visual Dashboard */}
      <div className="card p-6 bg-[#0f1118] border-white/[0.08] relative overflow-hidden">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Activity size={16} className="text-indigo-400" />
            <h2 className="text-sm font-semibold text-white tracking-tight">Scoring Weight Matrix</h2>
          </div>
          <span className="text-xs font-mono text-emerald-400">100% Calibrated</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              label: 'Skill Vector Similarity',
              weight: '50%',
              desc: 'Jaccard index calculated against required project languages & frameworks.',
              icon: Cpu,
              color: 'text-indigo-400',
              barColor: 'bg-indigo-500',
              pct: 50,
            },
            {
              label: 'Domain & Track Alignment',
              weight: '30%',
              desc: 'Overlap between target hackathon categories (Web3, AI, DePIN, FinTech).',
              icon: Target,
              color: 'text-sky-400',
              barColor: 'bg-sky-400',
              pct: 30,
            },
            {
              label: 'Role Complementarity',
              weight: '20%',
              desc: 'Penalizes duplicate disciplines to assemble balanced 4-discipline squads.',
              icon: ShieldCheck,
              color: 'text-emerald-400',
              barColor: 'bg-emerald-400',
              pct: 20,
            },
          ].map((item, i) => {
            const IconComp = item.icon;
            return (
              <div key={i} className="p-4 rounded-xl bg-[#090a0f] border border-white/[0.06] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-7 h-7 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-gray-300">
                      <IconComp size={14} />
                    </div>
                    <span className={`text-xl font-bold font-mono ${item.color}`}>{item.weight}</span>
                  </div>
                  <div className="text-xs font-semibold text-white mb-1">{item.label}</div>
                  <p className="text-[11px] text-gray-400 leading-relaxed mb-3">{item.desc}</p>
                </div>
                <div className="h-1.5 w-full bg-white/[0.06] rounded-full overflow-hidden">
                  <div className={`h-full ${item.barColor} rounded-full`} style={{ width: `${item.pct * 2}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Teammate matches */}
      {tab === 'teammates' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>Ranked by compatibility percentage</span>
            <span className="font-mono text-indigo-400">{userMatches.length} candidates available</span>
          </div>

          {userMatches.length === 0 ? (
            <div className="card text-center py-20 text-gray-400 border-dashed">
              <Users2 size={36} className="mx-auto mb-3 opacity-30" />
              <p className="text-base font-semibold text-gray-300">No candidate matches found</p>
              <p className="text-xs text-gray-500 mt-1">Try updating your skills in profile to widen your radar.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {userMatches.map(({ user, score, breakdown, sharedSkills, sharedInterests }) => (
                <UserCard 
                  key={user._id} 
                  user={user} 
                  score={score} 
                  breakdown={breakdown}
                  sharedSkills={sharedSkills} 
                  sharedInterests={sharedInterests} 
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Project matches */}
      {tab === 'projects' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>Projects seeking your core stack</span>
            <span className="font-mono text-indigo-400">{projectMatches.length} open rosters</span>
          </div>

          {projectMatches.length === 0 ? (
            <div className="card text-center py-20 text-gray-400 border-dashed">
              <FolderGit2 size={36} className="mx-auto mb-3 opacity-30" />
              <p className="text-base font-semibold text-gray-300">No project matches found</p>
              <p className="text-xs text-gray-500 mt-1">Check back soon or create your own project in Project Hub.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {projectMatches.map(({ project, score, matchedSkills }) => (
                <ProjectCard 
                  key={project._id} 
                  project={project}
                  matchScore={score} 
                  matchedSkills={matchedSkills} 
                  onJoin={handleJoinClick} 
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Join Request Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="card max-w-md w-full bg-[#11131c] border-white/[0.12] p-6 shadow-2xl">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
                <Send size={16} />
              </div>
              <h2 className="text-lg font-bold text-white tracking-tight">Join Request</h2>
            </div>
            
            <p className="text-gray-400 text-xs mb-4">
              Tell the project lead why you're a great fit for this team.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">Note to Team</label>
                <textarea 
                  className="input text-xs" 
                  rows={4} 
                  placeholder="I'm interested in this project because..." 
                  value={joinMessage}
                  onChange={(e) => setJoinMessage(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-2.5 mt-6">
              <button 
                onClick={() => setShowJoinModal(false)}
                className="btn-secondary flex-1 py-2 text-xs"
              >
                Cancel
              </button>
              <button 
                onClick={submitJoinRequest}
                disabled={submitting || !joinMessage.trim()}
                className="btn-primary flex-1 py-2 text-xs"
              >
                {submitting ? 'Submitting...' : 'Send Request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}