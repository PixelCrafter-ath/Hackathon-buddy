import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import TagInput from '../components/TagInput';
import { ROLES, SKILL_SUGGESTIONS, INTEREST_SUGGESTIONS } from '../utils/helpers';
import { Code2, ArrowRight, UserPlus, Sparkles } from 'lucide-react';

export default function Register() {
  const [form, setForm] = useState({
    name: '', email: '', password: '',
    role: 'Full Stack', bio: '', github: '', linkedin: '',
    skills: [], interests: [],
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await authAPI.register(form);
      login(data, data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check inputs.');
    } finally {
      setLoading(false);
    }
  };

  const set = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

  return (
    <div className="min-h-screen bg-[#08090d] py-12 px-4 relative overflow-hidden flex items-center justify-center selection:bg-indigo-500/30 selection:text-white">
      {/* Background Grid Pattern */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-[0.03]" 
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)`,
          backgroundSize: '32px 32px'
        }} 
      />

      {/* Subtle Ambient Radial Glow */}
      <div className="fixed -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[380px] bg-gradient-to-b from-indigo-600/20 via-sky-500/5 to-transparent blur-[140px] pointer-events-none" />

      <div className="w-full max-w-2xl relative z-10 animate-slide-up">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center justify-center mb-5 group">
            <img
              src="/hackathonbuddy-banner.png"
              alt="HackathonBuddy — Build Your Squad. Ship Your Vision."
              className="h-14 sm:h-16 w-auto rounded-2xl object-contain transition-transform duration-200 group-hover:scale-[1.02] shadow-lg"
            />
          </Link>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Create your <span className="font-serif italic font-normal text-indigo-300">builder</span> profile.
          </h1>
          <p className="text-gray-400 text-xs sm:text-sm mt-1.5">Initialize your vector profile to unlock algorithmic squad matching.</p>
        </div>

        <div className="card p-6 sm:p-8 bg-[#0f1118]/90 backdrop-blur-xl border-white/[0.09] shadow-2xl rounded-3xl">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg px-3.5 py-2.5 text-xs font-medium mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Basic info */}
              <div className="space-y-4">
                <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-2">
                  Identity & Access
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">Full Name</label>
                  <input 
                    className="input text-xs" 
                    placeholder="Alex Vance" 
                    required
                    value={form.name} 
                    onChange={(e) => setForm({ ...form, name: e.target.value })} 
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">Email Address</label>
                  <input 
                    className="input text-xs" 
                    type="email" 
                    placeholder="alex@build.dev" 
                    required
                    value={form.email} 
                    onChange={(e) => setForm({ ...form, email: e.target.value })} 
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">Password</label>
                  <input 
                    className="input text-xs font-mono" 
                    type="password" 
                    placeholder="Min 6 characters" 
                    required 
                    minLength={6}
                    value={form.password} 
                    onChange={(e) => setForm({ ...form, password: e.target.value })} 
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">Primary Discipline</label>
                  <select 
                    className="input text-xs" 
                    value={form.role} 
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  >
                    {ROLES.map((r) => <option key={r} value={r} className="bg-[#0f1118] text-white">{r}</option>)}
                  </select>
                </div>
              </div>

              {/* Skills and interests */}
              <div className="space-y-4">
                <div className="text-xs font-semibold text-sky-400 uppercase tracking-wider mb-2">
                  Stack & Target Tracks
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">Core Languages / Frameworks</label>
                  <TagInput 
                    tags={form.skills} 
                    onChange={set('skills')} 
                    suggestions={SKILL_SUGGESTIONS} 
                    placeholder="React, Rust, PyTorch..." 
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">Domains of Interest</label>
                  <TagInput 
                    tags={form.interests} 
                    onChange={set('interests')} 
                    suggestions={INTEREST_SUGGESTIONS} 
                    placeholder="AI Agents, Web3, DePIN..." 
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">GitHub Profile URL (Optional)</label>
                  <input 
                    className="input text-xs" 
                    placeholder="https://github.com/username" 
                    value={form.github}
                    onChange={(e) => setForm({ ...form, github: e.target.value })} 
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button 
                type="submit" 
                disabled={loading} 
                className="btn-primary w-full py-3 text-sm flex items-center justify-center gap-2"
              >
                <span>{loading ? 'Creating Account...' : 'Complete Profile & Launch'}</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-white/[0.06] text-center">
            <p className="text-gray-400 text-xs">
              Already have an account?{' '}
              <Link to="/login" className="text-indigo-400 font-semibold hover:text-indigo-300 transition-colors ml-1">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
