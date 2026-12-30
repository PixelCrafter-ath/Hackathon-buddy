import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/helpers';
import {
  Sparkles,
  LayoutDashboard,
  Users2,
  FolderGit2,
  Trophy,
  User,
  LogOut,
} from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/match', label: 'Matching', icon: Users2 },
    { path: '/projects', label: 'Projects', icon: FolderGit2 },
    { path: '/hackathons', label: 'Hackathons', icon: Trophy },
    { path: '/profile', label: 'Profile', icon: User },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 px-4 py-3 bg-[#08090d]/80 backdrop-blur-xl border-b border-white/[0.06]">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/dashboard" className="flex items-center gap-2.5 group shrink-0">
          <img
            src="/hb-mark.png"
            alt="HackathonBuddy"
            className="h-9 w-9 rounded-xl object-contain border border-white/[0.1] bg-[#0b0d13] p-0.5 transition-transform duration-200 group-hover:scale-105"
          />
          <span className="font-bold text-base sm:text-lg tracking-tight text-white">
            Hackathon<span className="bg-gradient-to-r from-sky-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">Buddy</span>
          </span>
        </Link>

        {/* Floating Pill Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 nav-pill px-1.5 py-1">
          {navLinks.map(({ path, label, icon: IconComponent }) => {
            const active = isActive(path);
            return (
              <Link
                key={path}
                to={path}
                className={`px-3.5 py-1.5 rounded-full flex items-center gap-2 text-xs font-medium transition-all duration-200 ${
                  active
                    ? 'bg-white text-[#08090d] font-semibold shadow-sm'
                    : 'text-gray-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <IconComponent
                  size={14}
                  className={active ? 'text-[#08090d]' : 'text-gray-400'}
                />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User profile & Logout */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden lg:flex flex-col items-end">
            <span className="text-xs font-semibold text-white leading-tight">
              {user?.name}
            </span>
            <span className="text-[10px] text-gray-400 font-medium">
              {user?.role || 'Builder'}
            </span>
          </div>

          <Link
            to="/profile"
            className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500/30 to-sky-500/30 border border-white/[0.15] hover:border-white/[0.3] flex items-center justify-center text-xs font-bold text-white transition-all"
            title="Profile"
          >
            {getInitials(user?.name)}
          </Link>

          <button
            onClick={handleLogout}
            className="w-8 h-8 rounded-full text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 flex items-center justify-center transition-colors border border-transparent hover:border-rose-500/20"
            title="Sign Out"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>

      {/* Mobile Nav Links */}
      <div className="md:hidden mt-2.5 pt-2 border-t border-white/[0.05] flex items-center justify-around">
        {navLinks.map(({ path, label, icon: IconComponent }) => {
          const active = isActive(path);
          return (
            <Link
              key={path}
              to={path}
              className={`flex flex-col items-center py-1 px-2.5 rounded-xl text-[10px] font-medium transition-colors ${
                active ? 'text-white bg-white/[0.08]' : 'text-gray-400'
              }`}
            >
              <IconComponent
                size={15}
                className={`mb-0.5 ${active ? 'text-indigo-400' : ''}`}
              />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
