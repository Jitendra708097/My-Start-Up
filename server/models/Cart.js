const mongoose = require('mongoose');

// Sub-schema for customization details
const customizationSchema = new mongoose.Schema({
  componentId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 0
  }
}, { _id: false });

// Sub-schema for cart items
const cartItemSchema = new mongoose.Schema({
  productId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Product', 
    required: true 
  },
  quantity: { 
    type: Number, 
    required: true, 
    min: 1, 
    default: 1 
  },
  
  // NEW: Customization for customizable products (like thali)
  // Array of component selections (e.g., 5 rotis, 0 rice, 2 sabji)
  customization: [customizationSchema],
  
  // NEW: Price at the time of adding to cart
  // This locks the price and prevents issues if product price changes later
  priceAtAdd: {
    type: Number,
    required: true,
    min: 0
  },
  
  // OPTIONAL: Snapshot of basic details for faster cart UI loading
  // Note: With populate(), these might not be needed, but keeping for backward compatibility
  name: String,
  description: String,
  image: String
  
  // Each cart item has its own _id for easy identification
  // Especially important for customizable products where same product
  // can exist multiple times with different customizations
}, { _id: true }); // _id: true allows each item to have unique _id

// Main Cart Schema
const cartSchema = new mongoose.Schema({
  // 1. One Cart per User
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true, 
    unique: true // Ensures a user has only one active cart document
  },

  // 2. The "Shop-First" Constraint
  // All items in this cart MUST belong to this Shop ID.
  // If user adds item from another shop, controller must clear items and update this ID.
  shopId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Shop',
    default: null
  },

  // 3. The Items
  items: [cartItemSchema],

  // 4. Cached Total (Auto-calculated on save)
  totalAmount: { 
    type: Number, 
    default: 0,
    min: 0
  }

}, { 
  timestamps: true,
  // Add virtuals to JSON output
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// ============================================
// INDEXES for Performance
// ============================================

// Index on userId for fast cart lookup
// cartSchema.index({ userId: 1 });

// Compound index for finding items in a specific user's cart
cartSchema.index({ userId: 1, 'items.productId': 1 });

// ============================================
// VIRTUALS
// ============================================

// Virtual for total number of items (sum of all quantities)
cartSchema.virtual('itemCount').get(function() {
  return this.items.reduce((count, item) => count + item.quantity, 0);
});

// ============================================
// METHODS
// ============================================

// Method to calculate total amount
cartSchema.methods.calculateTotal = function() {
  this.totalAmount = this.items.reduce((sum, item) => {
    return sum + (item.priceAtAdd * item.quantity);
  }, 0);
  return this.totalAmount;
};

// Method to check if cart belongs to a specific shop
cartSchema.methods.belongsToShop = function(shopId) {
  if (!this.shopId) return false;
  return this.shopId.toString() === shopId.toString();
};

// Method to find item by itemId
cartSchema.methods.findItemById = function(itemId) {
  return this.items.id(itemId);
};

// Method to check if identical item exists (including customization)
cartSchema.methods.findIdenticalItem = function(productId, customization) {
  if (!customization || customization.length === 0) {
    // For simple products, just match productId
    return this.items.find(item => 
      item.productId.toString() === productId.toString() && 
      (!item.customization || item.customization.length === 0)
    );
  }
  
  // For customizable products, match productId AND customization
  return this.items.find(item => {
    if (item.productId.toString() !== productId.toString()) return false;
    
    if (!item.customization || item.customization.length !== customization.length) {
      return false;
    }
    
    // Check if all components match
    return item.customization.every(ic => 
      customization.some(vc => 
        ic.componentId.toString() === vc.componentId.toString() && 
        ic.quantity === vc.quantity
      )
    );
  });
};

// ============================================
// MIDDLEWARE (Hooks)
// ============================================

// Pre-save hook: Auto-calculate total before saving
cartSchema.pre('save', function(next) {
  // Recalculate total amount
  this.calculateTotal();
  
  // If cart is empty, reset shopId
  if (this.items.length === 0) {
    this.shopId = null;
    this.totalAmount = 0;
  }
  
  // next();
});

// Post-save hook: Log cart updates (optional, for debugging)
cartSchema.post('save', function(doc) {
  console.log(`Cart updated for user: ${doc.userId}, Items: ${doc.items.length}, Total: ₹${doc.totalAmount}`);
});

// ============================================
// STATIC METHODS
// ============================================

// Static method to find or create cart for user
cartSchema.statics.findOrCreateCart = async function(userId) {
  let cart = await this.findOne({ userId });
  
  if (!cart) {
    cart = await this.create({
      userId,
      items: [],
      shopId: null,
      totalAmount: 0
    });
  }
  
  return cart;
};

// Static method to get cart with populated data
cartSchema.statics.getPopulatedCart = async function(userId) {
  return this.findOne({ userId })
    .populate({
      path: 'items.productId',
      select: 'name description image price category isVeg productType components isAvailable stock'
    })
    .populate('shopId', 'name address phone');
};

// ============================================
// EXPORT
// ============================================

module.exports = mongoose.model('Cart', cartSchema);