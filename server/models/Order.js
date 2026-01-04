const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  // 1. Who placed it?
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },

  // 2. Who is selling it?
  shopId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Shop', 
    required: true 
  },

  // 3. Who is delivering it? (Initially null)
  driverId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    default: null 
  },

  // 4. What did they buy?
  // We store a "Snapshot" of the name/price. 
  // If the shop changes the price later, this historical record shouldn't change.
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: { type: String, required: true },
    quantity: { type: Number, required: true },
    description: String,
    price: { type: Number, required: true } // Price at the moment of purchase
  }],

  // 5. Financials
  totalAmount: { type: Number, required: true },
  
  paymentStatus: { 
    type: String, 
    enum: ['PENDING', 'PAID', 'FAILED'], 
    default: 'PENDING' 
  },
  
  // Razorpay Data
  razorpayOrderId: { type: String },
  razorpayPaymentId: { type: String },

  // 6. The Lifecycle Status
  orderStatus: { 
    type: String, 
    enum: [
      'CREATED',             // User clicked checkout
      'WAITING_FOR_VENDOR',  // Payment done, waiting for Shopkeeper to accept
      'CONFIRMED',           // Shopkeeper accepted (Cooking started)
      'OUT_FOR_DELIVERY',    // Driver picked up
      'DELIVERED',           // OTP Verified
      'CANCELLED'            // Rejected/Refunded
    ], 
    default: 'CREATED' 
  },

  // 7. Security (The Handshake)
  deliveryOTP: { type: String }, // 4-Digit Code generated when Driver accepts

  // 8. Logistics
  // We copy the address here so if User changes their 'Home' address later, 
  // this old order doesn't point to the wrong place.
  deliveryLocation: {
    address: { type: String, required: true },
    coordinates: { 
      type: [Number], // [Longitude, Latitude]
      index: '2dsphere'
    } 
  },

  // CRITICAL: Payment idempotency key to prevent double-charging
  idempotencyKey: {
    type: String,
    unique: true,
    sparse: true,
    index: true
  },

  // CRITICAL: Refund and cancellation tracking
  refundStatus: {
    type: String,
    enum: ['NONE', 'PENDING', 'COMPLETED', 'FAILED'],
    default: 'NONE'
  },
  refundAmount: { type: Number },
  cancellationReason: String,
  cancelledBy: {
    type: String,
    enum: ['USER', 'SHOP', 'DRIVER', 'ADMIN']
  },

  // CRITICAL: Fee breakdown for analytics
  subtotal: { type: Number },
  platformFee: { type: Number },
  deliveryFee: { type: Number },
  tax: { type: Number },

  // CRITICAL: Special instructions and metadata
  specialInstructions: String,
  paymentAttempts: {
    type: Number,
    default: 0
  }

}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);