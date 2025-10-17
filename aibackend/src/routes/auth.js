const express = require('express');
const { 
  register, 
  login, 
  getCurrentUser,
  updateOnboarding,
  updateProfile 
} = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.get('/me', authenticate, getCurrentUser);
router.put('/onboarding', authenticate, updateOnboarding);
router.put('/profile', authenticate, updateProfile);

module.exports = router;