import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { formatDate, getInitials } from '../utils/helpers';
import { projectAPI, githubAPI } from '../services/api';
import { useState, useEffect } from 'react';
import {
  Terminal,
  MessageSquare,
  GitBranch,
  Check,
  X,
  Users,
  Sparkles,
  ExternalLink
} from 'lucide-react';

export default function ProjectCard({
  project: initialProject,
  onJoin,
  onLeave,
  matchScore,
  matchedSkills,
  showRequests = false
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState(initialProject);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    setProject(initialProject);
  }, [initialProject]);

  const isMember = project.teamMembers?.some(
    (m) => (m._id || m) === user?._id
  );
  const isPending = project.pendingRequests?.some(
    (req) => (req.user?._id || req.user) === user?._id
  );
  const isCreator = (project.createdBy?._id || project.createdBy) === user?._id;
  const isFull = project.teamMembers?.length >= project.maxTeamSize;

  const handleLinkRepo = async () => {
    const repoUrl = prompt('Enter GitHub Repository URL (e.g., https://github.com/user/repo):');
    if (!repoUrl) return;

    try {
      const parts = repoUrl.replace('https://github.com/', '').split('/');
      if (parts.length < 2) throw new Error('Invalid URL format');

      const repoOwner = parts[0];
      const repoName = parts[1];

      setActionLoading(true);
      const res = await githubAPI.linkRepo({
        projectId: project._id,
        repoName,
        repoOwner,
        repoUrl
      });
      setProject(res.data);
      alert('GitHub repository linked successfully!');
    } catch (err) {
      alert('Failed to link repository. Please check the URL.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprove = async (userId) => {
    try {
      setActionLoading(true);
      const res = await projectAPI.approve(project._id, userId);
      setProject(res.data);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to approve');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (userId) => {
    try {
      setActionLoading(true);
      const res = await projectAPI.reject(project._id, userId);
      setProject(res.data);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to reject');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="card hover:border-white/[0.16] transition-all flex flex-col h-full relative group">
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1 min-w-0">
          {matchScore !== undefined && (
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-[10px] font-mono font-medium text-emerald-400">
                {matchScore}% Match
              </span>
            </div>
          )}
          <h3 className="text-lg font-semibold text-white tracking-tight leading-snug truncate">
            {project.title}
          </h3>
        </div>
      </div>

      <p className="text-gray-400 text-xs mb-4 flex-1 line-clamp-3 leading-relaxed">
        {project.description}
      </p>

      {/* Skills */}
      <div className="space-y-3 mb-5">
        {matchedSkills?.length > 0 && (
          <div>
            <p className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider mb-1.5">
              Matching Skills
            </p>
            <div className="flex flex-wrap gap-1">
              {matchedSkills.map((s) => (
                <span key={s} className="tag-green text-[11px] py-0.5 px-2">{s}</span>
              ))}
            </div>
          </div>
        )}

        {project.requiredSkills?.length > 0 && (
          <div>
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
              Looking For
            </p>
            <div className="flex flex-wrap gap-1">
              {project.requiredSkills.map((s) => (
                <span key={s} className="tag text-[11px] py-0.5 px-2">{s}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Team Roster */}
      <div className="bg-[#0b0c12] border border-white/[0.06] rounded-lg p-3 mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
            Roster
          </span>
          <div className="flex items-center gap-1.5">
            <span className={`text-xs font-mono font-medium ${isFull ? 'text-amber-400' : 'text-gray-300'}`}>
              {project.teamMembers?.length || 0}/{project.maxTeamSize}
            </span>
            <div className="w-16 h-1.5 bg-white/[0.08] rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${isFull ? 'bg-amber-400' : 'bg-indigo-500'}`}
                style={{ width: `${((project.teamMembers?.length || 0) / project.maxTeamSize) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex -space-x-1.5">
          {project.teamMembers?.slice(0, 5).map((m, i) => (
            <div
              key={i}
              title={m.name}
              className="w-7 h-7 rounded-full bg-[#181a26] border-2 border-[#0b0c12] flex items-center justify-center text-[10px] font-semibold text-gray-200"
            >
              {getInitials(m.name || '?')}
            </div>
          ))}
          {project.teamMembers?.length > 5 && (
            <div className="w-7 h-7 rounded-full bg-white/[0.08] border-2 border-[#0b0c12] flex items-center justify-center text-[9px] font-medium text-gray-300">
              +{project.teamMembers.length - 5}
            </div>
          )}
        </div>
      </div>

      {/* Pending Requests for Owner */}
      {isCreator && showRequests && project.pendingRequests?.length > 0 && (
        <div className="mb-4 p-3 bg-indigo-950/20 rounded-lg border border-indigo-500/20">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] font-semibold text-indigo-300 uppercase tracking-wider">
              Join Requests ({project.pendingRequests.length})
            </p>
          </div>
          <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar pr-1">
            {project.pendingRequests.map((request) => (
              <div key={request.user?._id || request.user} className="p-2.5 rounded-md bg-[#0a0b10] border border-white/[0.06] flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-white truncate max-w-[120px]">
                    {request.user?.name || 'Applicant'}
                  </span>
                  <div className="flex gap-1">
                    <button
                      disabled={actionLoading}
                      onClick={() => handleApprove(request.user?._id || request.user)}
                      className="w-6 h-6 rounded bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-colors flex items-center justify-center"
                      title="Approve"
                    >
                      <Check size={12} />
                    </button>
                    <button
                      disabled={actionLoading}
                      onClick={() => handleReject(request.user?._id || request.user)}
                      className="w-6 h-6 rounded bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition-colors flex items-center justify-center"
                      title="Reject"
                    >
                      <X size={12} />
                    </button>
                  </div>
                </div>
                {request.aiSummary && (
                  <div className="text-[10px] text-gray-400 leading-snug italic bg-white/[0.02] p-1.5 rounded">
                    "{request.aiSummary}"
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer Actions */}
      <div className="mt-auto pt-3 border-t border-white/[0.06] flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-[9px] font-medium text-gray-400 uppercase tracking-wider">Lead</span>
          <span className="text-xs font-medium text-gray-300 truncate max-w-[110px]">
            {project.createdBy?.name || 'Anonymous'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {isMember && (
            <>
              <button
                onClick={() => navigate(`/editor/${project._id}`)}
                className="w-8 h-8 rounded-lg bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white flex items-center justify-center transition-colors border border-indigo-500/30"
                title="Collaborative Editor"
              >
                <Terminal size={14} />
              </button>
              <button
                onClick={() => navigate(`/chat/${project._id}`)}
                className="w-8 h-8 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-gray-300 flex items-center justify-center transition-colors border border-white/[0.06]"
                title="Squad Chat"
              >
                <MessageSquare size={14} />
              </button>
            </>
          )}

          {isCreator && !project.githubRepoName && (
            <button
              onClick={handleLinkRepo}
              disabled={actionLoading}
              className="btn-secondary py-1 px-2.5 text-xs flex items-center gap-1"
            >
              <GitBranch size={12} />
              <span>Link Git</span>
            </button>
          )}

          {!isCreator && !isMember && !isPending && !isFull && onJoin && (
            <button
              onClick={() => onJoin(project._id)}
              className="btn-primary py-1 px-3 text-xs"
            >
              Apply
            </button>
          )}

          {!isCreator && !isMember && isPending && (
            <span className="text-[11px] text-gray-400 italic px-2 py-1 bg-white/[0.03] rounded border border-white/[0.06]">
              Pending Review
            </span>
          )}

          {isCreator && (
            <span className="text-[10px] font-semibold text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded">
              Lead
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
