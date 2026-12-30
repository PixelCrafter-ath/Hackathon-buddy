import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/helpers';
import { BrandMark } from '../stageshow';
import { MessageSquare, Sparkles, CheckCircle2, Globe, Link2 } from 'lucide-react';

export default function UserCard({ user, score, breakdown, sharedSkills, sharedInterests }) {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();

  const isMe = currentUser?._id === user._id;

  return (
    <div className="card hover:border-white/[0.16] transition-all flex flex-col h-full relative group">
      {/* Header */}
      <div className="flex items-start gap-3.5 mb-3.5">
        <div className="w-11 h-11 rounded-lg bg-[#161824] border border-white/[0.1] flex items-center justify-center text-sm font-semibold text-gray-200 shrink-0">
          {getInitials(user.name)}
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-white truncate text-base leading-snug">{user.name}</h3>
          <div className="inline-flex items-center gap-1 mt-0.5">
            <span className="text-xs text-indigo-400 font-medium">
              {user.role || 'Full Stack Engineer'}
            </span>
          </div>
        </div>

        {score !== undefined && (
          <div className="text-right shrink-0">
            <div className="text-xl font-bold font-mono text-emerald-400 leading-none">{score}%</div>
            <div className="text-[10px] font-medium text-gray-400 uppercase tracking-wider mt-1">Match</div>
          </div>
        )}
      </div>

      {/* Score breakdown chips */}
      {breakdown && (
        <div className="flex flex-wrap gap-1.5 mb-3.5">
          {[
            { label: 'Skills', val: breakdown.skills, color: 'text-sky-400' },
            { label: 'Interests', val: breakdown.interests, color: 'text-indigo-400' },
            { label: 'Role', val: breakdown.role, color: 'text-emerald-400' },
          ].map(({ label, val, color }) => (
            <div key={label} className="bg-white/[0.03] border border-white/[0.06] px-2 py-0.5 rounded text-[10px] font-medium">
              <span className="text-gray-400 mr-1">{label}</span>
              <span className={color}>{val}</span>
            </div>
          ))}
        </div>
      )}

      {/* Bio */}
      {user.bio && (
        <p className="text-gray-400 text-xs mb-3.5 line-clamp-2 leading-relaxed">
          {user.bio}
        </p>
      )}

      {/* Skills section */}
      <div className="space-y-3 mb-5">
        {sharedSkills?.length > 0 && (
          <div>
            <p className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <CheckCircle2 size={11} />
              <span>Shared Expertise</span>
            </p>
            <div className="flex flex-wrap gap-1">
              {sharedSkills.map((s) => (
                <span key={s} className="tag-green text-[11px] py-0.5 px-2">{s}</span>
              ))}
            </div>
          </div>
        )}

        {user.skills?.length > 0 && (
          <div>
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Tech Stack</p>
            <div className="flex flex-wrap gap-1">
              {user.skills.slice(0, 4).map((s) => (
                <span key={s} className="tag text-[11px] py-0.5 px-2">{s}</span>
              ))}
              {user.skills.length > 4 && (
                <span className="text-[10px] text-gray-400 flex items-center px-1 font-medium">
                  +{user.skills.length - 4}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="mt-auto pt-3 border-t border-white/[0.06] flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {user.github && (
            <a
              href={user.github}
              target="_blank"
              rel="noreferrer"
              className="w-7 h-7 rounded-md bg-white/[0.04] hover:bg-white/[0.08] text-gray-300 flex items-center justify-center transition-colors"
              title="GitHub Profile"
            >
              <BrandMark brand="github" size={14} tile={false} />
            </a>
          )}
          {user.linkedin && (
            <a
              href={user.linkedin}
              target="_blank"
              rel="noreferrer"
              className="w-7 h-7 rounded-md bg-white/[0.04] hover:bg-white/[0.08] text-gray-400 hover:text-white flex items-center justify-center transition-colors"
              title="LinkedIn Profile"
            >
              <Link2 size={13} />
            </a>
          )}
        </div>
        
        {!isMe && (
          <button 
            onClick={() => navigate(`/chat/private/${user._id}`)}
            className="btn-secondary py-1.5 px-3 text-xs flex items-center gap-1.5"
          >
            <MessageSquare size={13} />
            <span>Message</span>
          </button>
        )}
      </div>
    </div>
  );
}
