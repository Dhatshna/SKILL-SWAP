const express = require('express');
const router = express.Router();
const {
  getMeta,
  updateProfile,
  uploadAvatar,
  addSkill,
  updateSkill,
  removeSkill,
  discoverUsers,
  getSmartMatches,
  getUserById,
} = require('../controllers/userController');
const { protect, optionalAuth } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

router.get('/meta', getMeta);
router.get('/discover', optionalAuth, discoverUsers);
router.get('/matches', protect, getSmartMatches);
router.put('/profile', protect, updateProfile);
router.post('/avatar', protect, upload.single('avatar'), uploadAvatar);
router.post('/skills', protect, addSkill);
router.put('/skills/:type/:skillId', protect, updateSkill);
router.delete('/skills/:type/:skillId', protect, removeSkill);
router.get('/:id', optionalAuth, getUserById);

module.exports = router;

