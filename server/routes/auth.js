const express = require('express');
const router = express.Router();
const {
  sendMobileOtp,
  verifyMobileOtp,
  verifyLoggedInPhoneOtp,
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
} = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');

router.post('/send-otp', sendMobileOtp);
router.post('/verify-otp', verifyMobileOtp);
router.post('/verify-phone-otp', requireAuth, verifyLoggedInPhoneOtp);
router.post('/register', register);
router.post('/login', login);
router.get('/me', requireAuth, getMe);
router.put('/profile', requireAuth, updateProfile);
router.put('/change-password', requireAuth, changePassword);

module.exports = router;
