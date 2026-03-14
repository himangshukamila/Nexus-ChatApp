const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// Multer config for avatar uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'avatar-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only image files are allowed'));
  },
});

// PUT /api/users/profile - Update profile (username + avatar)
router.put('/profile', protect, upload.single('avatar'), async (req, res) => {
  try {
    const { username } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) return res.status(404).json({ message: 'User not found' });

    if (username) {
      // Check if username is taken
      const existing = await User.findOne({ username: username.toLowerCase(), _id: { $ne: user._id } });
      if (existing) {
        return res.status(400).json({ message: 'Username already taken' });
      }
      user.username = username.toLowerCase();
    }

    if (req.file) {
      user.avatar = `/uploads/${req.file.filename}`;
    }

    user.profileComplete = true;
    await user.save();

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      username: user.username,
      avatar: user.avatar,
      profileComplete: user.profileComplete,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// GET /api/users/search?username=xxx - Search user by username
router.get('/search', protect, async (req, res) => {
  try {
    const { username } = req.query;
    if (!username) return res.status(400).json({ message: 'Username required' });

    const user = await User.findOne({
      username: username.toLowerCase(),
      _id: { $ne: req.user._id },
    }).select('name username avatar isOnline lastSeen privacy');

    if (!user) return res.status(404).json({ message: 'User not found' });

    const userObj = user.toObject();
    if (userObj.privacy?.onlineStatus === false) userObj.isOnline = false;
    if (userObj.privacy?.lastSeen === false) delete userObj.lastSeen;
    delete userObj.privacy;

    res.json(userObj);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/users/add-contact - Add a contact
router.post('/add-contact', protect, async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(req.user._id);

    if (!user.contacts.includes(userId)) {
      user.contacts.push(userId);
      await user.save();
    }

    res.json({ message: 'Contact added' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/users/contacts - Get all contacts
router.get('/contacts', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate(
      'contacts',
      'name username avatar isOnline lastSeen privacy'
    );
    
    const sanitizedContacts = user.contacts.map(c => {
      const cObj = c.toObject();
      if (cObj.privacy?.onlineStatus === false) cObj.isOnline = false;
      if (cObj.privacy?.lastSeen === false) delete cObj.lastSeen;
      delete cObj.privacy;
      return cObj;
    });
    
    res.json(sanitizedContacts);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PATCH /api/users/privacy - Update privacy settings
router.patch('/privacy', protect, async (req, res) => {
  try {
    const { readReceipts, onlineStatus, lastSeen } = req.body;
    const user = await User.findById(req.user._id);
    
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    if (readReceipts !== undefined) user.privacy.readReceipts = readReceipts;
    if (onlineStatus !== undefined) user.privacy.onlineStatus = onlineStatus;
    if (lastSeen !== undefined) user.privacy.lastSeen = lastSeen;

    await user.save();
    
    res.json({ privacy: user.privacy });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
