const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    // required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    // required: true,
 },
 shopId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shop',
    // required: true,
 },
 orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    // required: true,
 },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  comment: {
    type: String,
    required: false,
  },
  response: {
    type: String,
    responseAt: Date,
    required: false,
  },
  name:{
    type:String
  },
  image: [{
    type: String,
  }],
  helpfulVotes: {
    type: Number,
    default: 0,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },    
}, { timestamps: true });

const Review = mongoose.model('Review', reviewSchema);

module.exports = Review;
