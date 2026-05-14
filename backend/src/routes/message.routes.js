const express = require('express');
const router = express.Router();
const { getConversations, getMessages, sendMessage } = require('../controllers/message.controller');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, getConversations);
router.get('/:userId', authenticate, getMessages);
router.post('/:userId', authenticate, sendMessage);

module.exports = router;
