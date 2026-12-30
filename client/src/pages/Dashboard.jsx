import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { matchAPI, projectAPI } from '../services/api';
import UserCard from '../components/UserCard';
import ProjectCard from '../components/ProjectCard';
import {
  CommitVelocityChart,
  SquadSkillRadar,
  MilestoneTracker
} from '../components/DashboardCharts';
import {
  Users2,
  FolderGit2,
  Sparkles,
  AlertCircle,
  ArrowRight,
  Send,
  Code,
  Compass,
  Layers,
  UserCheck,
  TrendingUp,
  Activity,
  Zap,
  CheckCircle2
} from 'lucide-react';
export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [topMatches, setTopMatches] = useState([]);
  const [myProjects, setMyProjects] = useState([]);
  const [recProjects, setRecProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showJoinModal, setShowJoinModal] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [joinMessage, setJoinMessage] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [matchRes, myProjRes, recProjRes] = await Promise.all([
          matchAPI.getUsers(),
          projectAPI.getMy(),
          matchAPI.getProjects(),
        ]);
        setTopMatches(matchRes.data.slice(0, 3));
        setMyProjects(myProjRes.data);
        setRecProjects(recProjRes.data.slice(0, 3));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleJoinClick = (id) => {
    setSelectedProjectId(id);
    setShowJoinModal(true);
  };

  const submitJoinRequest = async () => {
    try {
      setLoading(true);
      await projectAPI.join(selectedProjectId, { message: joinMessage });
      setShowJoinModal(false);
      setJoinMessage('');

      const myProjRes = await projectAPI.getMy();
      setMyProjects(myProjRes.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to join');
    } finally {
      setLoading(false);
    }
  };

  const handleLeave = async (id) => {
    try {
      await projectAPI.leave(id);
      const myProjRes = await projectAPI.getMy();
      setMyProjects(myProjRes.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to leave');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-gray-400">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-4" />
        <p className="text-sm font-medium">Syncing workspace...</p>
      </div>
    );
  }

  const profileComplete = user?.skills?.length > 0 && user?.interests?.length > 0;

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 animate-fade-in space-y-10">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/[0.06]">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-medium text-indigo-400 mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Squad Command Center</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
            Welcome back, {user?.name?.split(' ')[0] || 'Builder'}
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Real-time telemetry, squad velocity, and algorithmic match radar.
          </p>
        </div>

        {/* Profile Alert */}
        {!profileComplete && (
          <div className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 px-4 py-3 rounded-xl md:max-w-md">
            <AlertCircle size={20} className="text-amber-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-amber-300">Complete your profile</p>
              <p className="text-[11px] text-amber-200/70">Add your core stack to unlock high-accuracy matching.</p>
            </div>
            <button
              onClick={() => navigate('/profile')}
              className="btn-primary py-1.5 px-3 text-xs bg-amber-600 hover:bg-amber-500 shrink-0"
            >
              Update
            </button>
          </div>
        )}
      </div>

      {/* Top Quick Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Skills Listed', value: user?.skills?.length || 0, icon: Code, color: 'text-sky-400', sub: 'Verified in profile' },
          { label: 'Domain Interests', value: user?.interests?.length || 0, icon: Compass, color: 'text-indigo-400', sub: 'Active tracks' },
          { label: 'Active Projects', value: myProjects.length, icon: Layers, color: 'text-emerald-400', sub: 'Workspace repos' },
          { label: 'Assigned Role', value: user?.role || 'Hacker', icon: UserCheck, color: 'text-gray-200', sub: 'Primary discipline' },
        ].map(({ label, value, icon: IconComponent, color, sub }) => (
          <div key={label} className="card p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-0.5">
                {label}
              </div>
              <div className={`text-2xl font-bold font-mono ${color}`}>{value}</div>
              <div className="text-[10px] text-gray-400 mt-1">{sub}</div>
            </div>
            <div className="w-9 h-9 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-gray-400">
              <IconComponent size={18} />
            </div>
          </div>
        ))}
      </div>

      {/* ========================================================= */}
      {/* VISUALLY APPEALING DASHBOARD CHARTS                       */}
      {/* ========================================================= */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity size={18} className="text-indigo-400" />
            <h2 className="text-lg font-semibold text-white tracking-tight">
              Squad Telemetry & Performance
            </h2>
          </div>
          <span className="text-xs text-gray-400 font-mono">Live Sync • 12ms</span>
        </div>

        {/* Dual Chart Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CommitVelocityChart />
          <SquadSkillRadar />
        </div>

        {/* Milestone Tracker */}
        <MilestoneTracker />
      </div>

      {/* ========================================================= */}
      {/* RECOMMENDATIONS & MATCHES                                 */}
      {/* ========================================================= */}
      <div className="grid lg:grid-cols-2 gap-8 pt-4 border-t border-white/[0.06]">
        {/* Top Matches Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Users2 size={18} className="text-indigo-400" />
              <h2 className="text-lg font-semibold text-white tracking-tight">Top Teammates</h2>
            </div>
            <button
              onClick={() => navigate('/match')}
              className="text-xs font-medium text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
            >
              <span>View All</span>
              <ArrowRight size={13} />
            </button>
          </div>

          {topMatches.length === 0 ? (
            <div className="card text-center py-12 text-gray-400 border-dashed">
              <Users2 size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-xs font-medium">No matches found. Try adding more skills to your profile.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5">
              {topMatches.map(({ user: u, score, breakdown, sharedSkills, sharedInterests }) => (
                <UserCard
                  key={u._id}
                  user={u}
                  score={score}
                  breakdown={breakdown}
                  sharedSkills={sharedSkills}
                  sharedInterests={sharedInterests}
                />
              ))}
            </div>
          )}
        </section>

        {/* Recommended Projects Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-sky-400" />
              <h2 className="text-lg font-semibold text-white tracking-tight">Recommended Projects</h2>
            </div>
            <button
              onClick={() => navigate('/projects')}
              className="text-xs font-medium text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
            >
              <span>Explore All</span>
              <ArrowRight size={13} />
            </button>
          </div>

          {recProjects.length === 0 ? (
            <div className="card text-center py-12 text-gray-400 border-dashed">
              <FolderGit2 size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-xs font-medium">No recommended projects right now. Create or join one!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5">
              {recProjects.map(({ project, score, matchedSkills }) => (
                <ProjectCard
                  key={project._id}
                  project={project}
                  matchScore={score}
                  matchedSkills={matchedSkills}
                  onJoin={handleJoinClick}
                  onLeave={handleLeave}
                  showRequests={true}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* My Projects Grid */}
      {myProjects.length > 0 && (
        <section className="pt-6 border-t border-white/[0.06]">
          <div className="flex items-center gap-2 mb-6">
            <FolderGit2 size={20} className="text-emerald-400" />
            <h2 className="text-xl font-bold text-white tracking-tight">My Active Workspaces</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {myProjects.map((p) => (
              <ProjectCard
                key={p._id}
                project={p}
                onJoin={handleJoinClick}
                onLeave={handleLeave}
                showRequests={true}
              />
            ))}
          </div>
        </section>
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
              Send a note to the project lead explaining how your background contributes to this build.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">Note to Team</label>
                <textarea
                  className="input text-xs"
                  rows={4}
                  placeholder="I'd love to join as the frontend lead because I've built similar apps with Next.js and Tailwind..."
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
                disabled={loading || !joinMessage.trim()}
                className="btn-primary flex-1 py-2 text-xs"
              >
                {loading ? 'Submitting...' : 'Send Request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
