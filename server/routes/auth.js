const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');
const { createRateLimiter } = require('../middleware/security');

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many authentication attempts. Please try again later.',
});

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);

module.exports = router;
