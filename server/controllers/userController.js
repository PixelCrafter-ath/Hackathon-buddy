const User = require('../models/User');
const { escapeRegex, isValidObjectId } = require('../middleware/security');

// @route  GET /api/users/me
const getMe = async (req, res) => {
  res.json(req.user);
};

// @route  PUT /api/users/update
const updateProfile = async (req, res) => {
  try {
    const { name, bio, skills, interests, role, github, linkedin } = req.body;
    const updates = {};

    if (typeof name === 'string' && name.trim()) updates.name = name.trim().slice(0, 100);
    if (typeof bio === 'string') updates.bio = bio.slice(0, 1000);
    if (typeof role === 'string' && role.trim()) updates.role = role.trim().slice(0, 60);
    if (typeof github === 'string') updates.github = github.slice(0, 200);
    if (typeof linkedin === 'string') updates.linkedin = linkedin.slice(0, 200);
    if (Array.isArray(skills)) updates.skills = skills.filter((s) => typeof s === 'string').slice(0, 30);
    if (Array.isArray(interests)) updates.interests = interests.filter((i) => typeof i === 'string').slice(0, 30);

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select('-password -githubAccessToken');

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update profile' });
  }
};

// @route  GET /api/users/all
const getAllUsers = async (req, res) => {
  try {
    const { search, role, skill } = req.query;
    const filter = { _id: { $ne: req.user._id } };

    if (typeof role === 'string' && role.trim()) filter.role = role.trim();
    if (typeof skill === 'string' && skill.trim()) {
      filter.skills = { $in: [new RegExp(escapeRegex(skill.trim()), 'i')] };
    }
    if (typeof search === 'string' && search.trim()) {
      filter.name = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    const users = await User.find(filter).select('-password -githubAccessToken');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch users' });
  }
};

// @route  GET /api/users/:id
const getUserById = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }
    const user = await User.findById(req.params.id).select('-password -githubAccessToken');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch user' });
  }
};

module.exports = { getMe, updateProfile, getAllUsers, getUserById };
