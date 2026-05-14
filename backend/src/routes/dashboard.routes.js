const express = require('express');
const router = express.Router();
const { getStats, getDashboardPosts, updateProfile, getSubscribers } = require('../controllers/dashboard.controller');
const { authenticate, requireRole } = require('../middleware/auth');
const { uploadAvatar } = require('../middleware/upload');
const prisma = require('../config/database');
const { uploadToS3 } = require('../config/storage');
const { v4: uuidv4 } = require('uuid');
const sharp = require('sharp');

router.use(authenticate);

router.get('/stats', getStats);
router.get('/posts', getDashboardPosts);
router.put('/profile', updateProfile);
router.get('/subscribers', getSubscribers);

// Upload avatar
router.post('/avatar', uploadAvatar.single('avatar'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const buffer = await sharp(req.file.buffer).resize(400, 400, { fit: 'cover' }).webp().toBuffer();
    const key = `avatars/${req.user.id}/${uuidv4()}.webp`;
    const url = await uploadToS3(key, buffer, 'image/webp');

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { avatarUrl: url },
      select: { avatarUrl: true },
    });

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Upload failed' });
  }
});

// Upload banner
router.post('/banner', uploadAvatar.single('banner'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const buffer = await sharp(req.file.buffer).resize(1500, 500, { fit: 'cover' }).webp().toBuffer();
    const key = `banners/${req.user.id}/${uuidv4()}.webp`;
    const url = await uploadToS3(key, buffer, 'image/webp');

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { bannerUrl: url },
      select: { bannerUrl: true },
    });

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Upload failed' });
  }
});

// Apply to become creator
router.post('/apply-creator', async (req, res) => {
  try {
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { isCreator: true, role: 'CREATOR' },
      select: { id: true, isCreator: true, creatorApproved: true },
    });
    res.json({ message: 'Application submitted. Awaiting admin approval.', user });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Notifications
router.get('/notifications', async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/notifications/read-all', async (req, res) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user.id, isRead: false },
      data: { isRead: true },
    });
    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
