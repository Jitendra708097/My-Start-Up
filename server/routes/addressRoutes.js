const express = require('express');
const router = express.Router();
const userMiddleware = require('../middleware/userMiddleware');
const {
  saveAddress,
  getUserAddresses,
  getAddressById,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
  getDefaultAddress
} = require('../controllers/addressController');

// All routes require authentication

// Address routes
router.post('/create', userMiddleware, saveAddress);
router.get('/',userMiddleware, getUserAddresses);
router.get('/get/default', userMiddleware, getDefaultAddress);
router.get('/get/:id', userMiddleware, getAddressById);
router.put('/update/:id', userMiddleware, updateAddress);
router.delete('/delete/:id',userMiddleware, deleteAddress);
router.put('/update/:id/default',userMiddleware, setDefaultAddress);

module.exports = router;