const Cart = require('../models/Cart');
const Product = require('../models/Product');

// ============================================
// Get User's Cart
// GET /api/cart
// ============================================
const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ userId: req.user._id })
      .populate({
        path: 'items.productId',
        select: 'name description image price category isVeg productType components'
      })
      .populate('shopId', 'name address phone');

    // If no cart exists, return an empty structure
    if (!cart) {
      return res.json({ 
        success: true, 
        data: { items: [], totalAmount: 0, shopId: null } 
      });
    }

    res.json({ success: true, data: cart });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch cart',
      error: error.message 
    });
  }
};

// ============================================
// Add Item to Cart
// POST /api/cart/add
// Body: { productId, quantity, customization?, customPrice? }
// ============================================
const addToCart = async (req, res) => {
  try {
    const { productId, quantity, customization, customPrice } = req.body;
    const userId = req.user._id;

    // Validation
    if (!productId || !quantity || quantity < 1) {
      return res.status(400).json({ 
        success: false,
        message: "Product ID and valid quantity are required" 
      });
    }

    // 1. Fetch Product details
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ 
        success: false,
        message: "Product not found" 
      });
    }

    // Check if product is available
    if (!product.isAvailable || product.isDeleted) {
      return res.status(400).json({ 
        success: false,
        message: "Product is not available" 
      });
    }

    // Check stock for simple products
    if (product.productType === 'simple' && product.stock < quantity) {
      return res.status(400).json({ 
        success: false,
        message: `Only ${product.stock} items available in stock` 
      });
    }

    // Validate and calculate price for customizable products
    let finalPrice = product.price;
    let validatedCustomization = [];

    if (product.productType === 'customizable') {
      if (customization && customization.length > 0) {
        // Validate each component
        for (const custom of customization) {
          const component = product.components.id(custom.componentId);
          
          if (!component) {
            return res.status(400).json({ 
              success: false,
              message: 'Invalid component in customization' 
            });
          }
          
          // Check quantity limits
          if (custom.quantity < component.minQuantity) {
            return res.status(400).json({ 
              success: false,
              message: `${component.name} quantity must be at least ${component.minQuantity}` 
            });
          }
          
          if (custom.quantity > component.maxQuantity) {
            return res.status(400).json({ 
              success: false,
              message: `${component.name} quantity cannot exceed ${component.maxQuantity}` 
            });
          }

          // Check if component can be removed
          if (custom.quantity === 0 && !component.isRemovable) {
            return res.status(400).json({ 
              success: false,
              message: `${component.name} cannot be removed` 
            });
          }

          // Check component stock if tracked
          if (component.stock !== null && custom.quantity > component.stock) {
            return res.status(400).json({ 
              success: false,
              message: `${component.name} is out of stock` 
            });
          }

          validatedCustomization.push({
            componentId: custom.componentId,
            quantity: custom.quantity
          });
        }
        
        // Use provided custom price (already calculated on frontend)
        finalPrice = customPrice || product.price;
      } else {
        // No customization provided, use default
        validatedCustomization = product.components.map(comp => ({
          componentId: comp._id,
          quantity: comp.defaultQuantity
        }));
      }
    }

    // 2. Find User's Cart
    let cart = await Cart.findOne({ userId });

    // --- SCENARIO 1: No Cart exists (First time) ---
    if (!cart) {
      cart = await Cart.create({
        userId,
        shopId: product.shopId,
        items: [{
          productId: product._id,
          quantity: quantity,
          customization: validatedCustomization,
          priceAtAdd: finalPrice
        }],
        totalAmount: finalPrice * quantity
      });

      // Populate before sending response
      await cart.populate('items.productId', 'name description image price category isVeg productType components');
      await cart.populate('shopId', 'name address phone');

      return res.json({ 
        success: true, 
        message: "Cart created successfully", 
        data: cart 
      });
    }

    // --- SCENARIO 2: Cart exists ---

    // A. CHECK SHOP CONFLICT (The USP Logic)
    if (cart.shopId && cart.shopId.toString() !== product.shopId.toString()) {
      return res.status(409).json({ 
        success: false, 
        error: "CONFLICT",
        message: "Your cart contains items from another shop. Clear it to add this item?" 
      });
    }

    // B. If cart was empty (shopId might be null), set the shopId
    if (!cart.shopId) {
      cart.shopId = product.shopId;
    }

    // C. Check if identical item already exists in cart
    // For customizable products, check if customization matches
    let itemIndex = -1;

    if (product.productType === 'customizable') {
      // Find item with same product AND same customization
      itemIndex = cart.items.findIndex(item => {
        if (item.productId.toString() !== productId) return false;
        
        if (!item.customization || item.customization.length !== validatedCustomization.length) {
          return false;
        }
        
        // Check if all components match
        return item.customization.every(ic => 
          validatedCustomization.some(vc => 
            ic.componentId.toString() === vc.componentId.toString() && 
            ic.quantity === vc.quantity
          )
        );
      });
    } else {
      // For simple products, just check productId
      itemIndex = cart.items.findIndex(item => 
        item.productId.toString() === productId
      );
    }

    if (itemIndex > -1) {
      // Item exists with same customization, update quantity
      cart.items[itemIndex].quantity += quantity;
    } else {
      // Item does not exist or different customization, push new
      cart.items.push({
        productId: product._id,
        quantity: quantity,
        customization: validatedCustomization,
        priceAtAdd: finalPrice
      });
    }

    // 3. Recalculate Total Amount
    cart.totalAmount = cart.items.reduce((acc, item) => {
      return acc + (item.priceAtAdd * item.quantity);
    }, 0);

    await cart.save();

    // Populate before sending response
    await cart.populate('items.productId', 'name description image price category isVeg productType components');
    await cart.populate('shopId', 'name address phone');

    res.json({ 
      success: true, 
      message: "Item added to cart", 
      data: cart 
    });

  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to add item to cart',
      error: error.message 
    });
  }
};

// ============================================
// Remove Item from Cart
// DELETE /api/cart/item/:itemId
// Note: Changed from productId to itemId
// ============================================
const removeFromCart = async (req, res) => {
  try {
    const { itemId } = req.params;
    const userId = req.user._id;

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(404).json({ 
        success: false,
        message: "Cart not found" 
      });
    }

    // 1. Filter out the item by its _id (not productId)
    const itemExists = cart.items.some(item => item._id.toString() === itemId);
    
    if (!itemExists) {
      return res.status(404).json({ 
        success: false,
        message: "Item not found in cart" 
      });
    }

    cart.items = cart.items.filter(item => item._id.toString() !== itemId);

    // 2. Recalculate Total
    cart.totalAmount = cart.items.reduce((acc, item) => {
      return acc + (item.priceAtAdd * item.quantity);
    }, 0);

    // 3. If Cart is empty, reset the ShopID
    if (cart.items.length === 0) {
      cart.shopId = null;
      cart.totalAmount = 0;
    }

    await cart.save();

    // Populate before sending response
    await cart.populate('items.productId', 'name description image price category isVeg productType components');
    await cart.populate('shopId', 'name address phone');

    res.json({ 
      success: true, 
      message: "Item removed from cart",
      data: cart 
    });

  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to remove item from cart',
      error: error.message 
    });
  }
};

// ============================================
// Update Cart Item Quantity
// PATCH /api/cart/item/:itemId
// Body: { quantity }
// ============================================
const updateCartItemQuantity = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    const userId = req.user._id;

    if (!quantity || quantity < 1) {
      return res.status(400).json({ 
        success: false,
        message: "Valid quantity is required" 
      });
    }

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(404).json({ 
        success: false,
        message: "Cart not found" 
      });
    }

    // Find the item
    const item = cart.items.id(itemId);
    // const item = cart.items.productId(itemId);
    
    if (!item) {
      return res.status(404).json({ 
        success: false,
        message: "Item not found in cart" 
      });
    }

    // Check stock for simple products
    const product = await Product.findById(item.productId);
    if (product && product.productType === 'simple' && product.stock < quantity) {
      return res.status(400).json({ 
        success: false,
        message: `Only ${product.stock} items available in stock` 
      });
    }

    // Update quantity
    item.quantity = quantity;

    // Recalculate Total Amount
    cart.totalAmount = cart.items.reduce((acc, item) => {
      return acc + (item.priceAtAdd * item.quantity);
    }, 0);

    await cart.save();

    // Populate before sending response
    await cart.populate('items.productId', 'name description image price category isVeg productType components');
    await cart.populate('shopId', 'name address phone');

    res.json({ 
      success: true, 
      message: "Cart updated",
      data: cart 
    });

  } catch (error) {
    console.error('Update cart item error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to update cart item',
      error: error.message 
    });
  }
};

// ============================================
// Clear Entire Cart
// DELETE /api/cart
// ============================================
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id });
    
    if (cart) {
      cart.items = [];
      cart.shopId = null;
      cart.totalAmount = 0;
      await cart.save();
    }

    res.json({ 
      success: true, 
      message: "Cart cleared successfully",
      data: { items: [], totalAmount: 0, shopId: null }
    });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to clear cart',
      error: error.message 
    });
  }
};

module.exports = { 
  getCart, 
  addToCart, 
  removeFromCart, 
  updateCartItemQuantity,
  clearCart 
};