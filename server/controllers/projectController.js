const Project = require('../models/Project');
const User = require('../models/User');
const { calculateProjectScore } = require('../services/matchService');
const { analyzeFit } = require('../services/aiService');
const { isValidObjectId } = require('../middleware/security');

// @route  POST /api/projects
const createProject = async (req, res) => {
  try {
    const { title, description, requiredSkills, interests, maxTeamSize } = req.body;

    if (typeof title !== 'string' || !title.trim() || typeof description !== 'string' || !description.trim()) {
      return res.status(400).json({ message: 'Project title and description are required' });
    }

    const parsedMax = Number(maxTeamSize);
    const safeMaxTeamSize = Number.isInteger(parsedMax) && parsedMax >= 2 && parsedMax <= 10 ? parsedMax : 5;

    const project = await Project.create({
      title: title.trim().slice(0, 120),
      description: description.trim().slice(0, 2000),
      requiredSkills: Array.isArray(requiredSkills) ? requiredSkills.filter((s) => typeof s === 'string').slice(0, 20) : [],
      interests: Array.isArray(interests) ? interests.filter((i) => typeof i === 'string').slice(0, 20) : [],
      maxTeamSize: safeMaxTeamSize,
      createdBy: req.user._id,
      teamMembers: [req.user._id],
    });
    await project.populate('createdBy', 'name role');
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create project' });
  }
};

// @route  GET /api/projects
const getProjects = async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('createdBy', 'name role')
      .populate('teamMembers', 'name role skills')
      .populate('pendingRequests.user', 'name role skills')
      .sort({ createdAt: -1 });

    const currentUser = await User.findById(req.user._id).select('-password -githubAccessToken');
    if (!currentUser) return res.status(404).json({ message: 'User not found' });

    const scoredProjects = projects.map((project) => {
      const { score, matchedSkills } = calculateProjectScore(currentUser, project);
      const projObj = project.toObject();
      // Only expose pendingRequests to project creator
      if (project.createdBy?._id?.toString() !== req.user._id.toString()) {
        projObj.pendingRequests = projObj.pendingRequests.map((r) => ({
          _id: r._id,
          user: r.user?._id ? { _id: r.user._id } : r.user,
        }));
      }
      return {
        ...projObj,
        matchScore: score,
        matchedSkills,
      };
    });

    res.json(scoredProjects);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch projects' });
  }
};

// @route  POST /api/projects/join/:id
const joinProject = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }

    const message = typeof req.body?.message === 'string' ? req.body.message.slice(0, 500) : '';
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (project.teamMembers.some((m) => m.toString() === req.user._id.toString())) {
      return res.status(400).json({ message: 'Already a member' });
    }

    if (project.pendingRequests.some((r) => r.user.toString() === req.user._id.toString())) {
      return res.status(400).json({ message: 'Request already sent' });
    }

    if (project.teamMembers.length >= project.maxTeamSize) {
      return res.status(400).json({ message: 'Team is full' });
    }

    const aiSummary = await analyzeFit(project, req.user, message);

    project.pendingRequests.push({
      user: req.user._id,
      message,
      aiSummary,
    });
    await project.save();
    await project.populate('createdBy', 'name role');
    await project.populate('teamMembers', 'name role skills');
    await project.populate('pendingRequests.user', 'name role skills');
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: 'Failed to submit join request' });
  }
};

// @route  POST /api/projects/approve/:id/:userId
const approveJoinRequest = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id) || !isValidObjectId(req.params.userId)) {
      return res.status(400).json({ message: 'Invalid project or user ID' });
    }

    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (project.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const requestExists = project.pendingRequests.some(
      (r) => r.user.toString() === req.params.userId
    );
    if (!requestExists) {
      return res.status(400).json({ message: 'Request not found' });
    }

    // Atomic update prevents concurrent approvals from exceeding maxTeamSize
    const updated = await Project.findOneAndUpdate(
      {
        _id: req.params.id,
        createdBy: req.user._id,
        'pendingRequests.user': req.params.userId,
        $expr: { $lt: [{ $size: '$teamMembers' }, '$maxTeamSize'] },
      },
      {
        $pull: { pendingRequests: { user: req.params.userId } },
        $addToSet: { teamMembers: req.params.userId },
      },
      { new: true }
    )
      .populate('createdBy', 'name role')
      .populate('teamMembers', 'name role skills')
      .populate('pendingRequests.user', 'name role skills');

    if (!updated) {
      return res.status(400).json({ message: 'Team is full or request no longer pending' });
    }

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Failed to approve join request' });
  }
};

// @route  POST /api/projects/reject/:id/:userId
const rejectJoinRequest = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id) || !isValidObjectId(req.params.userId)) {
      return res.status(400).json({ message: 'Invalid project or user ID' });
    }

    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (project.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    project.pendingRequests = project.pendingRequests.filter(
      (r) => r.user.toString() !== req.params.userId
    );

    await project.save();
    await project.populate('createdBy', 'name role');
    await project.populate('teamMembers', 'name role skills');
    await project.populate('pendingRequests.user', 'name role skills');
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: 'Failed to reject join request' });
  }
};

// @route  POST /api/projects/leave/:id
const leaveProject = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }

    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (project.createdBy.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Project creator cannot leave their own project' });
    }

    project.teamMembers = project.teamMembers.filter(
      (id) => id.toString() !== req.user._id.toString()
    );
    await project.save();
    res.json({ message: 'Left project' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to leave project' });
  }
};

// @route  GET /api/projects/my
const getMyProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [{ teamMembers: req.user._id }, { createdBy: req.user._id }],
    })
      .populate('createdBy', 'name role')
      .populate('teamMembers', 'name role skills')
      .populate('pendingRequests.user', 'name role skills');
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch your projects' });
  }
};

module.exports = {
  createProject,
  getProjects,
  joinProject,
  approveJoinRequest,
  rejectJoinRequest,
  leaveProject,
  getMyProjects,
};
