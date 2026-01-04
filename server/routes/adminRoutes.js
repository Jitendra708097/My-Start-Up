const express = require('express');
const router = express.Router();
const { createStaff, createShop, getAllStaff, getStaffById, deleteStaff } = require('../controllers/adminController');
const {
  getOverallMetrics,
  getMetricsWithDateFilter,
  getShopWiseMetrics,
  getDailyMetrics,
  getOrderStatusBreakdown,
  getTopShops
} = require('../controllers/analyticsController');
const userMiddleware = require('../middleware/userMiddleware');

// Staff Management Routes
router.post('/staff/create', createStaff);
router.get('/staff', getAllStaff);
router.get('/staff/:id', getStaffById);
router.delete('/staff/:id', deleteStaff);

// Shop Routes
router.post('/create-shop', createShop);

// Analytics Routes (protected)
router.get('/analytics/overall', getOverallMetrics);
router.get('/analytics/date-filter', getMetricsWithDateFilter);
router.get('/analytics/shop-wise', getShopWiseMetrics);
router.get('/analytics/daily', getDailyMetrics);
router.get('/analytics/order-status', getOrderStatusBreakdown);
router.get('/analytics/top-shops', getTopShops);

module.exports = router;