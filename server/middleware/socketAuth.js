const User = require('../models/User');
const Project = require('../models/Project');
const { verifyAuthToken } = require('../utils/jwt');
const { isValidObjectId } = require('./security');

/**
 * Socket.IO authentication middleware.
 * Requires a valid JWT in socket.handshake.auth.token (or Authorization header).
 */
const socketAuth = async (socket, next) => {
  try {
    const authHeader = socket.handshake.headers?.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
    const token = socket.handshake.auth?.token || bearerToken;

    if (!token || typeof token !== 'string') {
      return next(new Error('Authentication error: No token provided'));
    }

    const decoded = verifyAuthToken(token);
    const user = await User.findById(decoded.id).select('_id name role');
    if (!user) {
      return next(new Error('Authentication error: User not found'));
    }

    socket.user = {
      _id: user._id.toString(),
      name: user.name,
      role: user.role,
    };
    return next();
  } catch (err) {
    return next(new Error('Authentication error: Invalid token'));
  }
};

/**
 * Authorizes a socket user to join a chat or editor room.
 * - Private rooms (`id1_id2`): user must be one of the two participant IDs.
 * - Project rooms (`projectId`): user must be creator or in teamMembers.
 */
const authorizeRoomAccess = async (userId, roomId) => {
  if (!roomId || typeof roomId !== 'string') return false;

  if (roomId.includes('_')) {
    const parts = roomId.split('_');
    if (parts.length !== 2 || !parts.every(isValidObjectId)) return false;
    return parts.includes(userId.toString());
  }

  if (!isValidObjectId(roomId)) return false;
  const project = await Project.findById(roomId).select('createdBy teamMembers');
  if (!project) return false;

  const isCreator = project.createdBy.toString() === userId.toString();
  const isMember = project.teamMembers.some((m) => m.toString() === userId.toString());
  return isCreator || isMember;
};

module.exports = { socketAuth, authorizeRoomAccess };

