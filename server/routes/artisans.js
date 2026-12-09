const express = require('express');
const router = express.Router();
const { getAllArtisans, getArtisanById, updateArtisanProfile } = require('../controllers/artisanController');
const { ARTISAN_ROLES, requireAuth, requireRole } = require('../middleware/auth');

router.get('/', getAllArtisans);
router.put('/profile', requireAuth, requireRole(...ARTISAN_ROLES), updateArtisanProfile);
router.get('/:id', getArtisanById);

module.exports = router;
