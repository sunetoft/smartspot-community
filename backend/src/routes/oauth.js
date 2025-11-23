const express = require('express');
const router = express.Router();
const oauthController = require('../controllers/oauthController');

router.get('/install', oauthController.install);
router.get('/callback', oauthController.callback);

module.exports = router;
