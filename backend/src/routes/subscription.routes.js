const express = require('express');
const router = express.Router();
const { initiate, payhereNotify, mySubscriptions } = require('../controllers/subscription.controller');
const { authenticate } = require('../middleware/auth');

router.get('/my', authenticate, mySubscriptions);
router.post('/initiate', authenticate, initiate);
router.post('/payhere-notify', payhereNotify); // public webhook

module.exports = router;
