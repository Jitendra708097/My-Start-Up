const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  role: { 
    type: String, 
    enum: ['customer', 'shopkeeper', 'driver', 'admin'], 
    default: 'customer' 
  },

  // --- Customer Fields (Google) ---
  name: { type: String, required: true },
  email: { type: String, unique: true, sparse: true }, // sparse allows null for staff
  googleId: { type: String, unique: true, sparse: true },
  photo: { type: String },

  // --- Staff Fields (Phase 2) ---
  staffId: { type: String, unique: true, sparse: true }, // e.g. "SHOP_01"
  password: { type: String },

  phone: { type: String },

  // Link to Shop (for shopkeepers)
  shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop' },

}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);