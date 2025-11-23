const express = require('express');
const router = express.Router();
const invitationsController = require('../controllers/invitationsController');

router.post('/', invitationsController.createInvitation);
router.get('/verify', invitationsController.verifyInvitation);

module.exports = router;
