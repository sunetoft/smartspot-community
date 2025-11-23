const express = require('express');
const router = express.Router();
const postsController = require('../controllers/postsController');
const authenticateToken = require('../middleware/auth');

router.get('/feed', authenticateToken, postsController.getFeed);
router.post('/', authenticateToken, postsController.createPost);
router.post('/:postId/comments', authenticateToken, postsController.createComment);

module.exports = router;
