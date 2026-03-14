const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema(
  {
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
    ],
    lastMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message',
      default: null,
    },
    lastMessageTime: {
      type: Date,
      default: null,
    },
    lastMessageText: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

// Ensure unique chat between two users
chatSchema.index({ participants: 1 });

module.exports = mongoose.model('Chat', chatSchema);
