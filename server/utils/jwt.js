const jwt = require('jsonwebtoken');

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('FATAL: JWT_SECRET environment variable is not set.');
  }
  return secret;
};

const signAuthToken = (id) => {
  return jwt.sign({ id }, getJwtSecret(), { expiresIn: '7d' });
};

const verifyAuthToken = (token) => {
  return jwt.verify(token, getJwtSecret());
};

module.exports = { getJwtSecret, signAuthToken, verifyAuthToken };

