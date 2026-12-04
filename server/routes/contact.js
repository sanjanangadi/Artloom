const express = require('express');
const router = express.Router();
const { submitContactMessage, getAllContactMessages, resolveContactMessage } = require('../controllers/contactController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.post('/', submitContactMessage);
router.get('/', verifyToken, requireRole('admin'), getAllContactMessages);
router.put('/:id/resolve', verifyToken, requireRole('admin'), resolveContactMessage);

module.exports = router;
