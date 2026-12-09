const express = require('express');
const router = express.Router();
const { createEnquiry, getMyEnquiries, updateEnquiryStatus } = require('../controllers/enquiryController');
const { ARTISAN_ROLES, requireAuth, requireRole } = require('../middleware/auth');

router.post('/', requireAuth, createEnquiry);
router.get('/my-enquiries', requireAuth, getMyEnquiries);
router.put('/:id/status', requireAuth, requireRole(...ARTISAN_ROLES), updateEnquiryStatus);

module.exports = router;
