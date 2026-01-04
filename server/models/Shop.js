const mongoose = require('mongoose');

const shopSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    maxLength: 100
   },
  
  phone: { 
    type: String, 
    required: true,
    maxLength: 10,
    minLength: 10
  },
  // Link to a Shopkeeper User (Phase 2)
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  // CRITICAL: GeoJSON Location
  location: {
    type: { 
      type: String, 
      default: "Point" 
    },
    coordinates: { 
      type: [Number], 
      required: true 
    } // [Lng, Lat]
  },
  
  address: {
    type: String,
    required: true,
    maxLength: 200
  },

  tags: {
    type: String,
  }, // ["Bakery", "Grocery"]

  image: {
    type: String, // URL to the image
    required: true
  },
  
  slug: {
    type: String,
    unique: true,
    lowercase: true,
    trim: true
  },
  
  isOpen: { type: Boolean, default: true },
  openTime: { type: String }, // HH:MM format
  closeTime: { type: String }, // HH:MM format
  rating: { type: Number, default: 4.5 }
});

// Generate slug before saving
shopSchema.pre('save', function(next) {
  if (this.isModified('name') || !this.slug) {
    // Convert name to URL-friendly slug
    this.slug = this.name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Remove multiple consecutive hyphens
      .substring(0, 50); // Limit length
  }
  // next();
});

// Enable spatial queries ($near)
shopSchema.index({ location: "2dsphere" });
// shopSchema.index({ slug: 1 });

module.exports = mongoose.model('Shop', shopSchema);