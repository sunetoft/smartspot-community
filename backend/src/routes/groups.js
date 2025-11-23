const express = require('express');
const router = express.Router();
const groupsController = require('../controllers/groupsController');
const topicsController = require('../controllers/topicsController');

const authenticateToken = require('../middleware/auth');

router.get('/analytics', groupsController.getAnalytics); // Must be before /:id
router.get('/:id/members', authenticateToken, groupsController.getGroupMembers);
router.get('/:groupId/topics', authenticateToken, topicsController.getTopics);
router.post('/:groupId/topics', authenticateToken, topicsController.createTopic);
router.post('/:id/subscribe', authenticateToken, groupsController.subscribeGroup);
router.delete('/:id/subscribe', authenticateToken, groupsController.unsubscribeGroup);
router.get('/', groupsController.getAllGroups);
router.post('/', groupsController.createGroup);
router.put('/:id', groupsController.updateGroup);
router.delete('/:id', groupsController.deleteGroup);

module.exports = router;
