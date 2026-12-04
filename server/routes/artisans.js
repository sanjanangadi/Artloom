const express = require('express');
const router = express.Router();
const { getAllArtisans, getArtisanById, updateArtisanProfile } = require('../controllers/artisanController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', getAllArtisans);
router.put('/profile', verifyToken, requireRole('artisan'), updateArtisanProfile);
router.get('/:id', getArtisanById);

module.exports = router;
