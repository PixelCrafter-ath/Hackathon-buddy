const axios = require('axios');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Project = require('../models/Project');
const githubService = require('../services/githubService');
const { getJwtSecret, verifyAuthToken } = require('../utils/jwt');
const { isValidObjectId } = require('../middleware/security');

const isProjectMember = (project, userId) => {
  const uid = userId.toString();
  return (
    project.createdBy.toString() === uid ||
    project.teamMembers.some((m) => m.toString() === uid)
  );
};

// @route GET /api/github/login
const githubLogin = (req, res) => {
  try {
    // Verify caller's JWT token before signing OAuth state to prevent IDOR linking
    const authToken = req.query.token;
    if (!authToken || typeof authToken !== 'string') {
      return res.status(401).json({ message: 'Authentication token required for GitHub linking' });
    }
    const decoded = verifyAuthToken(authToken);
    const signedState = jwt.sign(
      { userId: decoded.id, purpose: 'github_oauth' },
      getJwtSecret(),
      { expiresIn: '10m' }
    );

    const url = `https://github.com/login/oauth/authorize?client_id=${encodeURIComponent(
      process.env.GITHUB_CLIENT_ID || ''
    )}&scope=repo,user&state=${encodeURIComponent(signedState)}`;
    return res.redirect(url);
  } catch (err) {
    return res.status(401).json({ message: 'Invalid authentication token' });
  }
};

// @route GET /api/github/callback
const githubCallback = async (req, res) => {
  const { code, state } = req.query;
  try {
    if (!code || !state || typeof state !== 'string') {
      return res.status(400).json({ message: 'Missing OAuth code or state' });
    }

    const decodedState = jwt.verify(state, getJwtSecret());
    if (decodedState.purpose !== 'github_oauth' || !isValidObjectId(decodedState.userId)) {
      return res.status(400).json({ message: 'Invalid OAuth state' });
    }

    const response = await axios.post(
      'https://github.com/login/oauth/access_token',
      {
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      },
      { headers: { Accept: 'application/json' } }
    );

    const accessToken = response.data.access_token;
    if (!accessToken) {
      return res.status(400).json({ message: 'Failed to obtain GitHub access token' });
    }

    const userRes = await axios.get('https://api.github.com/user', {
      headers: { Authorization: `token ${accessToken}` },
    });

    await User.findByIdAndUpdate(decodedState.userId, {
      githubId: userRes.data.id,
      githubAccessToken: accessToken,
      githubUsername: userRes.data.login,
    });

    const targetOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
    const payload = JSON.stringify({
      type: 'GITHUB_AUTH_SUCCESS',
      username: String(userRes.data.login || ''),
    });

    return res.send(`
      <!DOCTYPE html>
      <html>
        <body>
          <script>
            if (window.opener) {
              window.opener.postMessage(${payload}, ${JSON.stringify(targetOrigin)});
            }
            window.close();
          </script>
        </body>
      </html>
    `);
  } catch (err) {
    return res.status(500).json({ message: 'GitHub authentication failed' });
  }
};

// @route POST /api/github/link-repo
const linkRepo = async (req, res) => {
  try {
    const { projectId, repoName, repoOwner, repoUrl } = req.body;
    if (!isValidObjectId(projectId)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (project.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    project.githubRepoName = typeof repoName === 'string' ? repoName.trim() : '';
    project.githubRepoOwner = typeof repoOwner === 'string' ? repoOwner.trim() : '';
    project.githubRepoUrl = typeof repoUrl === 'string' ? repoUrl.trim() : '';
    await project.save();

    res.json(project);
  } catch (err) {
    res.status(500).json({ message: 'Failed to link repository' });
  }
};

// @route GET /api/github/files/:projectId
const getFiles = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.projectId)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }

    const project = await Project.findById(req.params.projectId);
    if (!project || !project.githubRepoName) {
      return res.status(404).json({ message: 'Project or Repo not found' });
    }

    if (!isProjectMember(project, req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to access this repository' });
    }

    const userWithToken = await User.findById(req.user._id).select('+githubAccessToken');
    const path = typeof req.query.path === 'string' ? req.query.path : '';
    const files = await githubService.getRepoFiles(
      userWithToken?.githubAccessToken,
      project.githubRepoOwner,
      project.githubRepoName,
      path
    );

    res.json(files);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load repository files' });
  }
};

// @route GET /api/github/file-content/:projectId
const getFile = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.projectId)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }

    const project = await Project.findById(req.params.projectId);
    if (!project || !project.githubRepoName) {
      return res.status(404).json({ message: 'Project or Repo not found' });
    }

    if (!isProjectMember(project, req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to access this file' });
    }

    const userWithToken = await User.findById(req.user._id).select('+githubAccessToken');
    const path = typeof req.query.path === 'string' ? req.query.path : '';
    const content = await githubService.getFileContent(
      userWithToken?.githubAccessToken,
      project.githubRepoOwner,
      project.githubRepoName,
      path
    );
    res.json(content);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load file content' });
  }
};

// @route PUT /api/github/update-file
const updateFile = async (req, res) => {
  try {
    const { projectId, path, content, message, sha } = req.body;
    if (!isValidObjectId(projectId)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }

    const project = await Project.findById(projectId);
    if (!project || !project.githubRepoName) {
      return res.status(404).json({ message: 'Project or Repo not found' });
    }

    if (!isProjectMember(project, req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to modify this repository' });
    }

    const userWithToken = await User.findById(req.user._id).select('+githubAccessToken');
    const result = await githubService.updateFile(
      userWithToken?.githubAccessToken,
      project.githubRepoOwner,
      project.githubRepoName,
      path,
      content,
      message,
      sha
    );
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update file' });
  }
};

module.exports = {
  githubLogin,
  githubCallback,
  linkRepo,
  getFiles,
  getFile,
  updateFile,
};
