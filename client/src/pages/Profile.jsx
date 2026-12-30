import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import TagInput from '../components/TagInput';
import { ROLES, SKILL_SUGGESTIONS, INTEREST_SUGGESTIONS } from '../utils/helpers';
import { User, CheckCircle2, AlertCircle, Save } from 'lucide-react';
import { BrandMark } from '../stageshow';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    role: user?.role || 'Full Stack',
    bio: user?.bio || '',
    github: user?.github || '',
    linkedin: user?.linkedin || '',
    skills: user?.skills || [],
    interests: user?.interests || [],
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const { data } = await userAPI.updateProfile(form);
      updateProfile(data);
      setMessage({ type: 'success', text: 'Profile changes saved and synchronized across vector index.' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to update profile. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const set = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 animate-fade-in space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3.5 pb-6 border-b border-white/[0.06]">
        <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
          <User size={20} />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Builder Profile</h1>
          <p className="text-gray-400 text-xs sm:text-sm mt-0.5">Manage your public hacker identity, core stack, and target tracks.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Left: Avatar Card */}
        <div className="md:col-span-1">
          <div className="card p-6 sticky top-24 text-center bg-[#0f1118] border-white/[0.08]">
            <div className="w-20 h-20 rounded-full bg-[#161824] border-2 border-white/[0.1] mx-auto mb-4 flex items-center justify-center text-2xl font-bold text-white shadow-inner">
               {user?.name?.charAt(0).toUpperCase() || 'B'}
            </div>
            <h3 className="font-semibold text-white text-base truncate">{user?.name}</h3>
            <p className="text-indigo-400 text-xs font-medium mt-0.5">{user?.role || 'Builder'}</p>
            <div className="mt-4 pt-4 border-t border-white/[0.06] text-left space-y-2 text-xs">
              <div className="flex justify-between text-gray-400">
                <span>Account Status:</span>
                <span className="text-emerald-400 font-medium">Active</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Match Readiness:</span>
                <span className="text-white font-mono font-medium">96%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Form */}
        <div className="md:col-span-2">
          <div className="card p-6 bg-[#0f1118] border-white/[0.08]">
            {message.text && (
              <div className={`mb-6 p-3 rounded-lg text-xs font-medium border flex items-center gap-2 ${
                message.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' : 'bg-red-500/10 border-red-500/20 text-red-400'
              }`}>
                {message.type === 'success' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                <span>{message.text}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">Full Name</label>
                  <input className="input text-xs" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">Primary Discipline</label>
                  <select className="input text-xs" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                    {ROLES.map((r) => <option key={r} value={r} className="bg-[#0f1118] text-white">{r}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">Short Bio</label>
                <textarea 
                  className="input text-xs" 
                  rows={3} 
                  value={form.bio} 
                  onChange={(e) => setForm({ ...form, bio: e.target.value })} 
                  placeholder="What makes you a great teammate? (e.g. built smart contracts, shipped production React apps)" 
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">GitHub URL</label>
                  <input className="input text-xs" value={form.github} onChange={(e) => setForm({ ...form, github: e.target.value })} placeholder="https://github.com/username" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">LinkedIn URL</label>
                  <input className="input text-xs" value={form.linkedin} onChange={(e) => setForm({ ...form, linkedin: e.target.value })} placeholder="https://linkedin.com/in/username" />
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-white/[0.06]">
                <div>
                  <label className="block text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-2">Technical Stack</label>
                  <TagInput tags={form.skills} onChange={set('skills')} suggestions={SKILL_SUGGESTIONS} placeholder="React, Rust, PyTorch..." />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-sky-400 uppercase tracking-wider mb-2">Interests & Target Tracks</label>
                  <TagInput tags={form.interests} onChange={set('interests')} suggestions={INTEREST_SUGGESTIONS} placeholder="AI Agents, Web3, FinTech..." />
                </div>
              </div>

              <div className="pt-2">
                <button type="submit" disabled={loading} className="btn-primary py-2.5 px-6 text-xs flex items-center gap-2">
                  <Save size={14} />
                  <span>{loading ? 'Saving Profile...' : 'Save Profile Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
