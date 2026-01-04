const express = require('express');
const router = express.Router();
const userMiddleware = require('../middleware/userMiddleware');
const { getMe, deleteUser, fetchAddresses } = require('../controllers/userController');
const { submitContactForm, getContacts, deleteContact } = require('../controllers/contactController');

// Protect all routes
router.use(userMiddleware);

// Get profile
router.get('/me', getMe);

// Delete account
router.delete('/me', deleteUser);

// Fetch addresses (example)
router.get('/addresses', fetchAddresses);

// Contact form route
router.post('/contact', submitContactForm);
router.get('/contact', getContacts);
router.delete('/contact/:id', deleteContact);

module.exports = router;