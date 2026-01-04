const express = require('express');
const router = express.Router();
const { createOrder,
     getOrdersForMyShop,
      getMyOrders,
       analyticsSummary, 
       trackOrder, 
       vendorAction, 
       verifyPayment, 
       getShopOrders, 
       getCustomerOrders, 
       fetchJobs, 
       completeJob, 
       acceptJob } = require('../controllers/orderController');
const userMiddleware = require('../middleware/userMiddleware');


router.post('/', userMiddleware, createOrder);
router.post('/verify', userMiddleware, verifyPayment);
router.post('/vendor-action', userMiddleware, vendorAction);
router.get('/shop/me', userMiddleware, getOrdersForMyShop);
router.get('/my', userMiddleware, getMyOrders);
router.get('/track/:orderId', userMiddleware, trackOrder);
router.get('/shop/:shopId', getShopOrders);
router.get('/customer/:userId', getCustomerOrders);
router.get('/driver/jobs', fetchJobs);
router.post('/driver/accept', userMiddleware, acceptJob);
router.post('/driver/complete', userMiddleware, completeJob);

router.get('/analytics/summary/:shopId', userMiddleware, analyticsSummary);

module.exports = router;