require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const jwt = require('jsonwebtoken');

const User = require('./models/User');
const Message = require('./models/Message');
const Chat = require('./models/Chat');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const chatRoutes = require('./routes/chats');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/chats', chatRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'OK', time: new Date() }));

// ─── Socket.io ───────────────────────────────────────────────────────────────

// Map: userId → { socketId, onlineStatus }
const onlineUsers = new Map();

// Socket auth middleware
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('Authentication error'));

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return next(new Error('User not found'));

    socket.user = user;
    next();
  } catch (err) {
    next(new Error('Authentication error'));
  }
});

io.on('connection', async (socket) => {
  const userId = socket.user._id.toString();
  console.log(`✅ User connected: ${socket.user.username || socket.user.name} (${userId})`);

  // Track online users
  onlineUsers.set(userId, { socketId: socket.id, onlineStatus: socket.user.privacy?.onlineStatus !== false });

  // Update DB
  await User.findByIdAndUpdate(userId, { isOnline: true });

  // Notify others (only if user privacy allows onlineStatus sharing)
  if (socket.user.privacy?.onlineStatus !== false) {
    socket.broadcast.emit('user_status', { userId, isOnline: true });
  }

  // Emit current online users to the newly connected user
  // Determine whom this user is allowed to see (or who allows themselves to be seen)
  const onlineList = Array.from(onlineUsers.entries())
    .filter(([id, data]) => data.onlineStatus || id === userId)
    .map(([id]) => id);
  socket.emit('online_users', onlineList);

  // ── Join a chat room ─────────────────────────────────────────────────────
  socket.on('join_chat', (chatId) => {
    socket.join(chatId);
    console.log(`👥 ${socket.user.username || socket.user.name} joined chat: ${chatId}`);
  });

  socket.on('leave_chat', (chatId) => {
    socket.leave(chatId);
  });

  // ── Send message ─────────────────────────────────────────────────────────
  socket.on('send_message', async (data) => {
    try {
      const { chatId, content } = data;

      // Validate content
      if (!content || typeof content !== 'string' || !content.trim()) {
        return socket.emit('error', { message: 'Message content cannot be empty' });
      }
      if (content.trim().length > 4000) {
        return socket.emit('error', { message: 'Message too long (max 4000 chars)' });
      }

      // Validate chat membership
      const chat = await Chat.findOne({ _id: chatId, participants: userId });
      if (!chat) return socket.emit('error', { message: 'Chat not found' });

      // Save message
      const message = await Message.create({
        chatId,
        sender: userId,
        content,
      });

      // Update chat's last message
      await Chat.findByIdAndUpdate(chatId, {
        lastMessage: message._id,
        lastMessageTime: new Date(),
        lastMessageText: content,
      });

      // Populate sender
      const populated = await Message.findById(message._id).populate(
        'sender',
        'name username avatar'
      );

      // Emit to everyone in the chat room (including sender)
      io.to(chatId).emit('receive_message', populated);

      // Also notify participants who are online but NOT in the chat room
      // (so their sidebar preview updates even if they haven't opened the chat)
      const otherParticipants = chat.participants.filter((p) => p.toString() !== userId);
      for (const participantId of otherParticipants) {
        const participantData = onlineUsers.get(participantId.toString());
        if (participantData && participantData.socketId) {
          const participantSocketId = participantData.socketId;
          const participantSocket = io.sockets.sockets.get(participantSocketId);
          const isInRoom = participantSocket?.rooms?.has(chatId);
          if (!isInRoom) {
            io.to(participantSocketId).emit('chat_updated', {
              chatId,
              lastMessageText: content,
              lastMessageTime: new Date(),
              senderId: userId,
              senderName: socket.user.name || socket.user.username,
            });
          }
        }
      }
    } catch (err) {
      console.error('send_message error:', err);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  // ── Typing indicators ────────────────────────────────────────────────────
  socket.on('typing', ({ chatId }) => {
    socket.to(chatId).emit('typing', { userId, chatId });
  });

  socket.on('stop_typing', ({ chatId }) => {
    socket.to(chatId).emit('stop_typing', { userId, chatId });
  });

  // ── Disconnect ───────────────────────────────────────────────────────────
  socket.on('disconnect', async () => {
    console.log(`❌ User disconnected: ${socket.user.username || socket.user.name}`);
    onlineUsers.delete(userId);

    const finalUser = await User.findByIdAndUpdate(userId, {
      isOnline: false,
      lastSeen: new Date(),
    }, { new: true });

    if (finalUser?.privacy?.onlineStatus !== false || finalUser?.privacy?.lastSeen !== false) {
      socket.broadcast.emit('user_status', {
        userId,
        isOnline: false,
        lastSeen: finalUser?.privacy?.lastSeen !== false ? new Date() : null,
      });
    }
  });
});

// ─── MongoDB + Server Start ──────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/chatapp';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    server.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });
