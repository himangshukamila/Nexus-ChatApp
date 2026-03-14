const express = require('express');
const router = express.Router();
const Chat = require('../models/Chat');
const Message = require('../models/Message');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

function sanitizeChat(chat, reqUserId) {
  const chatObj = chat.toObject();
  chatObj.participants = chatObj.participants.map(p => {
    if (p._id.toString() !== reqUserId.toString()) {
      if (p.privacy?.onlineStatus === false) p.isOnline = false;
      if (p.privacy?.lastSeen === false) delete p.lastSeen;
    }
    delete p.privacy;
    return p;
  });
  return chatObj;
}

// GET /api/chats - Get all chats for current user
router.get('/', protect, async (req, res) => {
  try {
    const chats = await Chat.find({ participants: req.user._id })
      .populate('participants', 'name username avatar isOnline lastSeen privacy')
      .populate('lastMessage')
      .sort({ lastMessageTime: -1, updatedAt: -1 });

    const sanitizedChats = chats.map(chat => sanitizeChat(chat, req.user._id));
    res.json(sanitizedChats);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/chats - Create or get chat between two users
router.post('/', protect, async (req, res) => {
  try {
    const { participantId } = req.body;

    if (!participantId) return res.status(400).json({ message: 'Participant ID required' });

    // Prevent chatting with yourself
    if (participantId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot start a chat with yourself' });
    }

    // Verify participant exists
    const participantExists = await User.findById(participantId).select('_id');
    if (!participantExists) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if chat already exists
    let chat = await Chat.findOne({
      participants: { $all: [req.user._id, participantId], $size: 2 },
    })
      .populate('participants', 'name username avatar isOnline lastSeen privacy')
      .populate('lastMessage');

    if (chat) return res.json(sanitizeChat(chat, req.user._id));

    // Create new chat
    chat = await Chat.create({
      participants: [req.user._id, participantId],
    });

    chat = await Chat.findById(chat._id)
      .populate('participants', 'name username avatar isOnline lastSeen privacy')
      .populate('lastMessage');

    // Add to each user's contacts
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { contacts: participantId },
    });
    await User.findByIdAndUpdate(participantId, {
      $addToSet: { contacts: req.user._id },
    });

    res.status(201).json(sanitizeChat(chat, req.user._id));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/chats/:chatId/messages - Get messages for a chat
router.get('/:chatId/messages', protect, async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (page - 1) * limit;

    const chat = await Chat.findOne({
      _id: req.params.chatId,
      participants: req.user._id,
    });

    if (!chat) return res.status(404).json({ message: 'Chat not found' });

    const messages = await Message.find({ chatId: req.params.chatId })
      .populate('sender', 'name username avatar')
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/chats/:chatId/messages - Send a message (REST fallback)
router.post('/:chatId/messages', protect, async (req, res) => {
  try {
    const { content } = req.body;

    const chat = await Chat.findOne({
      _id: req.params.chatId,
      participants: req.user._id,
    });

    if (!chat) return res.status(404).json({ message: 'Chat not found' });

    const message = await Message.create({
      chatId: req.params.chatId,
      sender: req.user._id,
      content,
    });

    await Chat.findByIdAndUpdate(req.params.chatId, {
      lastMessage: message._id,
      lastMessageTime: new Date(),
      lastMessageText: content,
    });

    const populated = await Message.findById(message._id).populate(
      'sender',
      'name username avatar'
    );

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
