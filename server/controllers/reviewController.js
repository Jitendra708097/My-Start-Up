const Review = require('../models/Review');


const createReview = async (req, res) => {
  try {
    const { rating, comment, shopId, productId, orderId, userId, name } = req.body;
    if (!rating) {
      return res.status(400).json({ message: 'Rating is required' });
    }
    const newReview = await Review.create({ rating, comment, shopId, productId, orderId, userId, isVerified:true, name});
    await newReview.save();
    res.status(201).json({ message: 'Review created successfully', review: newReview });
  } catch (error) {
    console.error('Error creating review:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getShopReviews = async (req, res) => {
  try {
    const { shopId } = req.params;
    console.log(shopId)
    const reviews = await Review.find({ shopId });
    res.status(200).json({ reviews });
  } catch (error) {
    console.error('Error fetching shop reviews:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    const reviews = await Review.find({ productId });
    res.status(200).json({ reviews });
  } catch (error) {
    console.error('Error fetching product reviews:', error);
    res.status(500).json({ message: 'Server error' });
  } 
};

const getOrderReview = async (req, res) => {
  try {
    const { orderId } = req.params;
    const review = await Review.findOne({ orderId });
    if (!review) {
      return res.status(404).json({ message: 'Review not found for this order' });
    }
    res.status(200).json({ review });
  } catch (error) {
    console.error('Error fetching order review:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const removeReview = async (req, res) => {
  try {
    const { reviewId } = req.params;    
    const deletedReview = await Review.findByIdAndDelete({ _id: reviewId });
    if (!deletedReview) {
      return res.status(404).json({ message: 'Review not found' });
    }
    res.status(200).json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const reportReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { reason } = req.body;
    // Logic to handle reporting the review (e.g., save to a ReportedReviews collection)
    res.status(200).json({ message: 'Review reported successfully' });
  } catch (error) {
    console.error('Error reporting review:', error);
    res.status(500).json({ message: 'Server error' });
  } 
};

const markReviewHelpful = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const review = await Review.findById({ _id: reviewId });
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    review.helpfulVotes += 1;
    await review.save();
    res.status(200).json({ message: 'Marked review as helpful', helpfulVotes: review.helpfulVotes });
  } catch (error) {
    console.error('Error marking review as helpful:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
module.exports = {
  createReview,
  getShopReviews,
    getProductReviews,  
    getOrderReview,
    removeReview,
    reportReview,
    markReviewHelpful
};