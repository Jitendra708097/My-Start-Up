const mongoose = require('mongoose');

// Schema for individual components (for customizable items)
const componentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    maxlength: 50
  },
  defaultQuantity: {
    type: Number,
    required: true,
    default: 1,
    min: 0
  },
  minQuantity: {
    type: Number,
    default: 0, // 0 means optional (customer can remove it)
    min: 0
  },
  maxQuantity: {
    type: Number,
    default: 5,
    min: 1
  },
  quantityUnit: {
    type: String,
    enum: ['piece', 'bowl', 'serving', 'gram', 'ml'],
    default: 'piece'
  },
  pricePerUnit: {
    type: Number,
    default: 0, // 0 means included in base price
    min: 0
  },
  additionalPricePerUnit: {
    type: Number,
    default: 0, // Extra charge for additional quantity beyond default
    min: 0
  },
  stock: {
    type: Number,
    default: null // null means unlimited/not tracked separately
  },
  isRemovable: {
    type: Boolean,
    default: true // Can customer remove this component?
  }
}, { _id: true });

const productSchema = new mongoose.Schema({
  shopId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Shop', 
    required: true,
    index: true
  },
  
  name: { 
    type: String,
    required: true,
    maxlength: 100,
    trim: true
  },
  
  description: { 
    type: String,
    maxlength: 500,
    trim: true
  },
  
  // Base price (for customizable: price with default components)
  price: {
    type: Number, 
    required: true,
    min: 0
  },
  
  image: {
    type: String,
    required: true
  },
  
  // Additional images
  images: [{
    type: String
  }],
  
  category: { 
    type: String,
    maxlength: 50,
    required: true,
    index: true
  },
  
  // NEW: Product type
  productType: {
    type: String,
    enum: ['simple', 'customizable'],
    default: 'simple',
    required: true
  },
  
  // NEW: For customizable products (plates/thalis)
  components: [componentSchema],
  
  // For simple products
  isAvailable: { 
    type: Boolean, 
    default: true,
    index: true
  },
  
  // Stock management (for simple products)
  stock: {
    type: Number,
    default: 10,
    min: 0
  },
  
  maxOrderQuantity: {
    type: Number,
    default: 10,
    min: 1
  },
  
  lowStockThreshold: {
    type: Number,
    default: 5,
    min: 0
  },
  
  // Preparation time (in minutes)
  prepTime: {
    type: Number,
    default: 20,
    min: 0
  },
  
  // Tags for search/filter
  tags: [{
    type: String,
    maxlength: 30
  }],
  
  // Dietary info
  isVeg: {
    type: Boolean,
    default: true
  },
  
  isVegan: {
    type: Boolean,
    default: false
  },
  
  spiceLevel: {
    type: String,
    enum: ['mild', 'medium', 'spicy', 'extra-spicy', 'not-applicable'],
    default: 'not-applicable'
  },
  
  // Nutritional info (optional)
  nutritionalInfo: {
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number
  },
  
  // Ratings
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  
  totalRatings: {
    type: Number,
    default: 0,
    min: 0
  },
  
  // Soft delete
  isDeleted: {
    type: Boolean,
    default: false,
    index: true
  },
  
  deletedAt: {
    type: Date,
    default: null
  }
  
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
productSchema.index({ shopId: 1, isAvailable: 1, isDeleted: 1 });
productSchema.index({ category: 1, isAvailable: 1 });
productSchema.index({ stock: 1, lowStockThreshold: 1 });
productSchema.index({ averageRating: -1 });
productSchema.index({ name: 'text', description: 'text', tags: 'text' });

// Virtual for low stock alert
productSchema.virtual('isLowStock').get(function() {
  if (this.productType === 'simple') {
    return this.stock <= this.lowStockThreshold;
  }
  return false;
});

// Method to calculate dynamic price based on customization
productSchema.methods.calculateCustomPrice = function(customization) {
  if (this.productType !== 'customizable') {
    return this.price;
  }
  
  let totalPrice = this.price;
  
  if (customization && customization.components) {
    this.components.forEach(component => {
      const customComp = customization.components.find(
        c => c.componentId.toString() === component._id.toString()
      );
      
      if (customComp) {
        const quantityDiff = customComp.quantity - component.defaultQuantity;
        
        if (quantityDiff > 0) {
          // Additional quantity
          totalPrice += quantityDiff * component.additionalPricePerUnit;
        }
      }
    });
  }
  
  return totalPrice;
};

// Method to validate customization
productSchema.methods.validateCustomization = function(customization) {
  if (this.productType !== 'customizable') {
    return { valid: true };
  }
  
  const errors = [];
  
  if (!customization || !customization.components) {
    return { valid: true }; // Use defaults
  }
  
  this.components.forEach(component => {
    const customComp = customization.components.find(
      c => c.componentId.toString() === component._id.toString()
    );
    
    if (customComp) {
      // Check min/max quantity
      if (customComp.quantity < component.minQuantity) {
        errors.push(`${component.name} quantity must be at least ${component.minQuantity}`);
      }
      
      if (customComp.quantity > component.maxQuantity) {
        errors.push(`${component.name} quantity cannot exceed ${component.maxQuantity}`);
      }
      
      // Check if component can be removed
      if (customComp.quantity === 0 && !component.isRemovable) {
        errors.push(`${component.name} cannot be removed`);
      }
      
      // Check stock (if tracked)
      if (component.stock !== null && customComp.quantity > component.stock) {
        errors.push(`${component.name} is out of stock`);
      }
    }
  });
  
  return {
    valid: errors.length === 0,
    errors: errors
  };
};

// Pre-save hook
productSchema.pre('save', function(next) {
  // Auto-set isAvailable based on stock
  if (this.productType === 'simple' && this.stock === 0) {
    this.isAvailable = false;
  }
  
  // next();
});

module.exports = mongoose.model('Product', productSchema);