import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Code2, ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await authAPI.login({ email, password });
      login(data, data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[#08090d] relative overflow-hidden selection:bg-indigo-500/30 selection:text-white">
      {/* Background Grid Pattern */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-[0.03]" 
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)`,
          backgroundSize: '32px 32px'
        }} 
      />

      {/* Subtle Ambient Radial Glow */}
      <div className="fixed -top-40 left-1/2 -translate-x-1/2 w-[650px] h-[350px] bg-gradient-to-b from-indigo-600/20 via-sky-500/5 to-transparent blur-[130px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10 animate-slide-up">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center justify-center mb-5 group">
            <img
              src="/hackathonbuddy-banner.png"
              alt="HackathonBuddy — Build Your Squad. Ship Your Vision."
              className="h-14 sm:h-16 w-auto rounded-2xl object-contain transition-transform duration-200 group-hover:scale-[1.02] shadow-lg"
            />
          </Link>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Welcome <span className="font-serif italic font-normal text-indigo-300">back.</span>
          </h1>
          <p className="text-gray-400 text-xs sm:text-sm mt-1.5">Sign in to your squad command center.</p>
        </div>

        <div className="card p-6 sm:p-8 bg-[#0f1118]/90 backdrop-blur-xl border-white/[0.09] shadow-2xl rounded-3xl">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg px-3.5 py-2.5 text-xs font-medium mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">Email Address</label>
              <input
                type="email"
                className="input text-xs"
                placeholder="alex@build.dev"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">Password</label>
              <input
                type="password"
                className="input text-xs font-mono"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="pt-2">
              <button 
                type="submit" 
                disabled={loading} 
                className="btn-pill-white w-full py-3 text-xs flex items-center justify-center gap-2 group"
              >
                <span>{loading ? 'Authenticating...' : 'Sign In to Workspace'}</span>
                <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-white/[0.06] text-center">
            <p className="text-gray-400 text-xs">
              Don't have an account?{' '}
              <Link to="/register" className="text-indigo-400 font-semibold hover:text-indigo-300 transition-colors ml-1">
                Create One
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
