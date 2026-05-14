const express = require('express');
const router = express.Router();
const { listCreators, getCreator, getCreatorPosts } = require('../controllers/creator.controller');
const { authenticate, optionalAuth } = require('../middleware/auth');

router.get('/', optionalAuth, listCreators);
router.get('/:username', optionalAuth, getCreator);
router.get('/:username/posts', optionalAuth, getCreatorPosts);

module.exports = router;
