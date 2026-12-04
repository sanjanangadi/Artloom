const express = require('express');
const router = express.Router();
const { createEnquiry, getMyEnquiries, updateEnquiryStatus } = require('../controllers/enquiryController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.post('/', verifyToken, createEnquiry);
router.get('/my-enquiries', verifyToken, getMyEnquiries);
router.put('/:id/status', verifyToken, requireRole('artisan'), updateEnquiryStatus);

module.exports = router;
