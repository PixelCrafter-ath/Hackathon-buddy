const { socketAuth, authorizeRoomAccess } = require('../middleware/socketAuth');

module.exports = (io) => {
  const editorNamespace = io.of('/editor');
  editorNamespace.use(socketAuth);

  editorNamespace.on('connection', (socket) => {
    socket.on('join_editor', async (projectId) => {
      try {
        const allowed = await authorizeRoomAccess(socket.user._id, projectId);
        if (!allowed) {
          socket.emit('editor_error', { message: 'Not authorized to join this editor room' });
          return;
        }
        socket.join(projectId);
      } catch (err) {
        socket.emit('editor_error', { message: 'Failed to join editor room' });
      }
    });

    socket.on('code_change', ({ projectId, path, content } = {}) => {
      if (!projectId || !socket.rooms.has(projectId)) return;
      if (typeof path !== 'string' || typeof content !== 'string') return;
      socket.to(projectId).emit('code_update', { path, content });
    });

    socket.on('cursor_move', ({ projectId, cursor } = {}) => {
      if (!projectId || !socket.rooms.has(projectId)) return;
      socket.to(projectId).emit('cursor_update', {
        userId: socket.user._id,
        name: socket.user.name,
        cursor,
      });
    });

    socket.on('disconnect', () => {});
  });
};
