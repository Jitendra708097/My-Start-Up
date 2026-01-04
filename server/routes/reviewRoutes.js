const { getOrderReview, getProductReviews, markReviewHelpful, getShopReviews, createReview, removeReview, reportReview } = require('../controllers/reviewController');
const express = require('express');
const router = express.Router();

// Route to create a new review
router.post('/add', createReview);
router.get('/product/:productId', getProductReviews);
router.get('/shop/:shopId', getShopReviews);
router.get('/order/:orderId', getOrderReview);
router.delete('/:reviewId', removeReview);
router.post('/:reviewId/report', reportReview);
router.post('/:reviewId/helpful', markReviewHelpful);

module.exports = router;
