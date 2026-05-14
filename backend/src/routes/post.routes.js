const express = require('express');
const router = express.Router();
const { createPost, deletePost, toggleFavorite, getFeed } = require('../controllers/post.controller');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { uploadMedia } = require('../middleware/upload');

router.get('/feed', optionalAuth, getFeed);
router.post('/', authenticate, uploadMedia.array('media', 10), createPost);
router.delete('/:id', authenticate, deletePost);
router.post('/:id/favorite', authenticate, toggleFavorite);

module.exports = router;
