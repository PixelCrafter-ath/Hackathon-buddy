const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const { securityHeaders } = require('./middleware/security');
const { socketAuth, authorizeRoomAccess } = require('./middleware/socketAuth');

dotenv.config();

const app = express();
const server = http.createServer(app);
const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';

// Socket.io setup with CORS
const io = new Server(server, {
  cors: {
    origin: allowedOrigin,
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(securityHeaders);
app.use(cors({ origin: allowedOrigin }));
app.use(express.json({ limit: '100kb' }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/match', require('./routes/match'));
app.use('/api/github', require('./routes/github'));
app.use('/api/hackathons', require('./routes/hackathon'));

// Health check
app.get('/', (req, res) => res.json({ message: 'Hackathon Buddy API running 🚀' }));

// Initialize Editor Socket
require('./sockets/editorSocket')(io);

const Message = require('./models/Message');

// --- Socket.io Real-time Chat (Authenticated & Room-Authorized) ---
io.use(socketAuth);

io.on('connection', (socket) => {
  socket.on('join_room', async (roomId) => {
    try {
      const allowed = await authorizeRoomAccess(socket.user._id, roomId);
      if (!allowed) {
        socket.emit('chat_error', { message: 'Not authorized to join this room' });
        return;
      }

      socket.join(roomId);
      const history = await Message.find({ roomId }).sort({ timestamp: 1 }).limit(100);
      socket.emit('room_history', history);
    } catch (err) {
      socket.emit('chat_error', { message: 'Error joining chat room' });
    }
  });

  socket.on('leave_room', (roomId) => {
    if (typeof roomId === 'string') {
      socket.leave(roomId);
    }
  });

  socket.on('send_message', async (data = {}) => {
    const { roomId, message } = data;
    if (!roomId || typeof roomId !== 'string' || !socket.rooms.has(roomId)) {
      socket.emit('chat_error', { message: 'Join room before sending messages' });
      return;
    }

    if (typeof message !== 'string' || !message.trim() || message.length > 4000) {
      socket.emit('chat_error', { message: 'Invalid message payload' });
      return;
    }

    try {
      // Derive sender identity strictly from verified JWT socket.user
      const newMessage = new Message({
        roomId,
        sender: {
          id: socket.user._id,
          name: socket.user.name,
        },
        message: message.trim(),
        timestamp: new Date(),
      });

      await newMessage.save();
      io.to(roomId).emit('receive_message', newMessage);
    } catch (err) {
      socket.emit('chat_error', { message: 'Failed to send message' });
    }
  });

  socket.on('disconnect', () => {});
});

// Connect to MongoDB and start server (skip auto-listen when imported in tests)
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
      console.log('✅ MongoDB connected');
      server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
    })
    .catch((err) => console.error('MongoDB connection error:', err));
}

module.exports = { app, server, io };
