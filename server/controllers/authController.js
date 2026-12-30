const User = require('../models/User');
const { signAuthToken } = require('../utils/jwt');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// @route  POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password, skills, interests, role, bio, github, linkedin } = req.body;

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string'
    ) {
      return res.status(400).json({ message: 'Name, email, and password must be valid strings' });
    }

    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!trimmedName || !EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ message: 'Please provide a valid name and email address' });
    }

    if (password.length < 6 || password.length > 128) {
      return res.status(400).json({ message: 'Password must be between 6 and 128 characters' });
    }

    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password,
      skills: Array.isArray(skills) ? skills.filter((s) => typeof s === 'string').slice(0, 30) : [],
      interests: Array.isArray(interests) ? interests.filter((i) => typeof i === 'string').slice(0, 30) : [],
      role: typeof role === 'string' && role.trim() ? role.trim() : 'Full Stack',
      bio: typeof bio === 'string' ? bio.slice(0, 1000) : '',
      github: typeof github === 'string' ? github.slice(0, 200) : '',
      linkedin: typeof linkedin === 'string' ? linkedin.slice(0, 200) : '',
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      skills: user.skills,
      interests: user.interests,
      role: user.role,
      token: signAuthToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed' });
  }
};

// @route  POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      skills: user.skills,
      interests: user.interests,
      role: user.role,
      bio: user.bio,
      github: user.github,
      linkedin: user.linkedin,
      token: signAuthToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ message: 'Authentication failed' });
  }
};

module.exports = { register, login };
