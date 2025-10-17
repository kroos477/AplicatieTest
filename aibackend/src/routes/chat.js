const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

// Send message endpoints
router.post('/send', chatController.sendMessage);
router.post('/stream', chatController.streamMessage);

// Regenerate response
router.post('/regenerate', chatController.regenerateResponse);

// Conversation management
router.get('/conversations/:userId', chatController.getConversations);
router.get('/conversation/:conversationId', chatController.getConversation);
router.put('/conversation/:conversationId', chatController.updateConversation);
router.delete('/conversation/:conversationId', chatController.deleteConversation);

// Search
router.get('/search/:userId', chatController.searchConversations);

// Reactions
router.post('/reaction', chatController.addReaction);
router.post('/attach-project', chatController.attachProject);
router.post('/send-materials', chatController.sendMaterialsRequest);

module.exports = router;
