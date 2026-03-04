const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');
const upload = require('../config/multer');

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/user/:userId', authController.getUserProfileById);

// Protected routes
router.get('/profile', auth, authController.getUserProfile);
router.put('/profile', auth, authController.updateUserProfile);
router.post('/upload-resume', auth, upload.single('resume'), authController.uploadResume);
router.put('/change-password', auth, authController.changePassword);

module.exports = router;
