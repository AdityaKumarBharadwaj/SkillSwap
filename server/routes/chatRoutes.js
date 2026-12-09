const express = require('express');
const router = express.Router();
const { chatWithBot } = require('../controllers/chatController');

// Route: /api/chat
router.post('/', chatWithBot);

module.exports = router;
