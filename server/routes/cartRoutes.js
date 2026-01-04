const express = require('express');
const router = express.Router();
const { getCart, addToCart, removeFromCart, clearCart, updateCartItemQuantity } = require('../controllers/cartController');
const userMiddleware = require('../middleware/userMiddleware');


// these all routes for customer.
router.get('/', userMiddleware, getCart);
router.post('/add', userMiddleware, addToCart);
router.delete('/item/:itemId', userMiddleware, removeFromCart);
router.delete('/', userMiddleware, clearCart);
router.patch('/item/:itemId', userMiddleware, updateCartItemQuantity);

module.exports = router;