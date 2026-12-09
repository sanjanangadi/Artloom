const express = require('express');
const router = express.Router();
const { sendAadhaarOtp, verifyAadhaarOtp, submitCraftProof } = require('../controllers/verificationController');
const { ARTISAN_ROLES, requireAuth, requireRole } = require('../middleware/auth');
const { uploadDocument } = require('../middleware/upload');

// Step B: Aadhaar Verification (Sandbox Mode)
router.post('/send-aadhaar-otp', requireAuth, requireRole(...ARTISAN_ROLES), sendAadhaarOtp);
router.post('/verify-aadhaar-otp', requireAuth, requireRole(...ARTISAN_ROLES), verifyAadhaarOtp);

// Step C: Craft Proof Submission
router.post(
  '/artisan/craft-proof',
  requireAuth,
  requireRole(...ARTISAN_ROLES),
  uploadDocument('craftProof'),
  submitCraftProof
);

module.exports = router;
