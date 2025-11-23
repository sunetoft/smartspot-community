const express = require('express');
const router = express.Router();
const topicsController = require('../controllers/topicsController');
const authenticateToken = require('../middleware/auth');

// Public or Protected? Protected usually.
router.use(authenticateToken);

router.get('/:id', topicsController.getTopic);
router.put('/:id', topicsController.updateTopic);
router.delete('/:id', topicsController.deleteTopic);
router.post('/:id/subscribe', topicsController.subscribeTopic);
router.delete('/:id/subscribe', topicsController.unsubscribeTopic);
router.get('/:id/posts', topicsController.getTopicPosts);

module.exports = router;
