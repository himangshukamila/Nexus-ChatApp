const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// POST /api/auth/login - Login or register with email + name
router.post('/login', async (req, res) => {
  try {
    const { email, name } = req.body;

    if (!email || !name) {
      return res.status(400).json({ message: 'Email and name are required' });
    }

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({ email, name });
    } else {
      // Update name if changed
      if (user.name !== name) {
        user.name = name;
        await user.save();
      }
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      username: user.username,
      avatar: user.avatar,
      profileComplete: user.profileComplete,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/auth/me - Get current user
router.get('/me', protect, async (req, res) => {
  res.json(req.user);
});

module.exports = router;
