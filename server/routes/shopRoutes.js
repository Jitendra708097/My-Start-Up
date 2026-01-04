const express = require('express');
const router = express.Router();
const { getNearbyShops, getShopMenu, createShop, updateShop, deleteShop, getShopBySlug, fetchAllShops, toggleShopStatus } = require('../controllers/shopController');
const upload = require('../middleware/upload');

// Public Routes

router.get('/', getNearbyShops);          // /api/shops?lat=..&lng=..
router.get('/slug/:slug', getShopBySlug); // /api/shops/slug/pizza-hut-downtown
router.get('/:id/menu', getShopMenu);     // /api/shops/:id/menu (supports both ID and slug)
router.post('/create',upload.single('shopImage'), createShop);           // /api/shops/create
router.put('/:id', updateShop);           // /api/shops/:id
router.delete('/:id', deleteShop);        // /api/shops/:id
router.get('/all/shops', fetchAllShops); // /api/shops/all/shops
router.patch('/status', toggleShopStatus); // /api/shops/status

module.exports = router;