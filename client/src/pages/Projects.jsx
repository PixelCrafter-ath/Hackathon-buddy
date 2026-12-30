import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { projectAPI } from '../services/api';
import ProjectCard from '../components/ProjectCard';
import TagInput from '../components/TagInput';
import { SKILL_SUGGESTIONS, INTEREST_SUGGESTIONS } from '../utils/helpers';
import { 
  FolderGit2, 
  Search, 
  Plus, 
  X, 
  Layers, 
  Send 
} from 'lucide-react';

const INITIAL_FORM = {
  title: '', description: '', requiredSkills: [], interests: [], maxTeamSize: 5,
};

export default function Projects() {
  const [searchParams] = useSearchParams();
  const initialSkill = searchParams.get('skill') || '';

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState(initialSkill);
  const [error, setError] = useState('');

  const [showJoinModal, setShowJoinModal] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [joinMessage, setJoinMessage] = useState('');

  const load = async () => {
    try {
      const { data } = await projectAPI.getAll();
      setProjects(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const skillParam = searchParams.get('skill');
    if (skillParam) {
      setSearch(skillParam);
    }
  }, [searchParams]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await projectAPI.create(form);
      setForm(INITIAL_FORM);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create project');
    } finally {
      setSubmitting(false);
    }
  };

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

  const handleLeave = async (id) => {
    try {
      await projectAPI.leave(id);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to leave');
    }
  };

  const filtered = projects.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase()) ||
      p.requiredSkills?.some((s) => s.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 pb-6 border-b border-white/[0.06]">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight leading-tight mb-2">
            Project Hub
          </h1>
          <p className="text-gray-400 text-sm">
            Discover hackathon projects seeking teammates or launch your own vision.
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative flex-1 md:w-72">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
            <input 
              className="input pl-9 text-xs" 
              placeholder="Search by title or stack..."
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
            />
          </div>
          <button 
            onClick={() => setShowForm(!showForm)} 
            className={`btn-primary py-2.5 px-4 text-xs shrink-0 flex items-center gap-1.5 ${
              showForm ? 'bg-white/[0.1] hover:bg-white/[0.15] text-white border-white/[0.1]' : ''
            }`}
          >
            {showForm ? (
              <>
                <X size={14} />
                <span>Cancel</span>
              </>
            ) : (
              <>
                <Plus size={14} />
                <span>New Project</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Create form */}
      {showForm && (
        <div className="card mb-10 p-6 bg-[#0f1118] border-white/[0.1] animate-slide-up">
          <div className="flex items-center gap-2 mb-6">
            <FolderGit2 size={18} className="text-indigo-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">Create New Project</h2>
          </div>
          
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg px-3.5 py-2.5 text-xs font-medium mb-5">
              {error}
            </div>
          )}

          <form onSubmit={handleCreate} className="space-y-5">
            <div className="grid md:grid-cols-2 gap-5">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">Project Title</label>
                  <input 
                    className="input text-xs" 
                    placeholder="e.g. AI-Powered Smart Assistant" 
                    required
                    value={form.title} 
                    onChange={(e) => setForm({ ...form, title: e.target.value })} 
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">Description</label>
                  <textarea 
                    className="input text-xs" 
                    rows={4} 
                    placeholder="Describe the problem, hackathon track, and what you're building..." 
                    required
                    value={form.description} 
                    onChange={(e) => setForm({ ...form, description: e.target.value })} 
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">Skills Needed</label>
                  <TagInput 
                    tags={form.requiredSkills} 
                    onChange={(v) => setForm({ ...form, requiredSkills: v })}
                    suggestions={SKILL_SUGGESTIONS} 
                    placeholder="React, Rust, PyTorch..." 
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">Domains</label>
                  <TagInput 
                    tags={form.interests} 
                    onChange={(v) => setForm({ ...form, interests: v })}
                    suggestions={INTEREST_SUGGESTIONS} 
                    placeholder="FinTech, Web3, Health..." 
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">Max Team Size</label>
                  <input 
                    type="number" 
                    className="input w-28 text-xs font-mono" 
                    min={2} 
                    max={10}
                    value={form.maxTeamSize} 
                    onChange={(e) => setForm({ ...form, maxTeamSize: Number(e.target.value) })} 
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button 
                type="submit" 
                disabled={submitting} 
                className="btn-primary py-2.5 px-6 text-xs"
              >
                {submitting ? 'Creating...' : 'Publish Project'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Projects grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 text-gray-400">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-3" />
          <p className="text-xs font-medium">Loading project directory...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-20 text-gray-400 border-dashed">
          <Layers size={36} className="mx-auto mb-3 opacity-30" />
          <p className="text-base font-semibold text-gray-300">No projects found</p>
          <p className="text-xs text-gray-500 mt-1">Try adjusting your search criteria or create a project.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((project) => (
            <ProjectCard 
              key={project._id} 
              project={project} 
              matchScore={project.matchScore}
              matchedSkills={project.matchedSkills}
              onJoin={handleJoinClick} 
              onLeave={handleLeave} 
              showRequests={true} 
            />
          ))}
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
                <label className="block text-xs font-medium text-gray-300 mb-1.5">Your Message</label>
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
