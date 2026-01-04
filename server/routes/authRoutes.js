const express = require('express');
const passport = require('passport');
const router = express.Router();
const { googleCallback, staffLogin, logout, resetPassword, forgotPassword } = require('../controllers/authController');
const userMiddleware = require('../middleware/userMiddleware');

// User Google Auth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get('/google/callback', passport.authenticate('google', { session: false }), googleCallback);

// Staff Auth
router.post('/staff-login', staffLogin);
router.post('/forgot-password', forgotPassword); 
router.post('/reset-password/:token/:userId', resetPassword);

// Common
router.post('/logout', userMiddleware, logout);
router.get('/check-auth', userMiddleware, (req, res) => {
  console.log("Check Auth: ",req.user);
  res.json({ success: true, data: req.user });
});

module.exports = router;