import { useSelector, useDispatch } from 'react-redux';
import { 
  clearAllCartItems, 
  getCartItems, 
  updateCartItemQuantity, 
  removeItemFromCart,
  selectCartItems,
  selectCartTotal,
  selectCartLoading
} from '../redux/slices/cartSlice';
import { Link, useNavigate } from 'react-router';
import { useEffect, useState, useCallback, useMemo } from 'react';
import toast from 'react-hot-toast';
import logger from '../utils/logger';
import { FaTrash, FaMinus, FaPlus, FaShoppingBag, FaLeaf } from 'react-icons/fa';

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  // Use selectors
  const items = useSelector(selectCartItems);
  const total = useSelector(selectCartTotal);
  const cartLoading = useSelector(selectCartLoading);
  
  const [localLoading, setLocalLoading] = useState(false);
  const [updatingItems, setUpdatingItems] = useState({});

  // Memoized calculations
  const cartSummary = useMemo(() => {
    const itemTotal = items.reduce((sum, item) => {
      const itemPrice = item.priceAtAdd || item.productId?.price || item.price || 0;
      return sum + (itemPrice * item.quantity);
    }, 0);
    
    const deliveryFee = itemTotal > 0 && itemTotal < 200 ? 20 : 0; // Free delivery above ₹200
    const toPay = itemTotal + deliveryFee;
    
    return {
      itemTotal,
      deliveryFee,
      toPay,
      itemCount: items.reduce((count, item) => count + item.quantity, 0)
    };
  }, [items]);

  // Fetch cart on component mount
  useEffect(() => {
    const fetchCart = async () => {
      try {
        await dispatch(getCartItems()).unwrap();
        logger.info('Cart fetched successfully', { itemCount: items.length });
      } catch (error) {
        logger.error('Failed to fetch cart', error.message);
        toast.error('Failed to load cart items');
      }
    };
    
    fetchCart();
  }, [dispatch]);

  // Handle quantity update
  const handleQuantityUpdate = useCallback(async (itemId, newQuantity) => {
    if (newQuantity < 1) {
      handleRemoveItem(itemId);
      return;
    }

    setUpdatingItems(prev => ({ ...prev, [itemId]: true }));
    
    try {
      await dispatch(updateCartItemQuantity({
        itemId, // Changed from productId to itemId
        quantity: newQuantity
      })).unwrap();
      
      logger.success('Cart quantity updated', { itemId, newQuantity });
      toast.success('Cart updated successfully');
    } catch (error) {
      logger.error('Failed to update quantity', error.message);
      toast.error('Failed to update quantity');
    } finally {
      setUpdatingItems(prev => ({ ...prev, [itemId]: false }));
    }
  }, [dispatch]);

  // Handle item removal
  const handleRemoveItem = useCallback(async (itemId) => {
    if (!itemId) {
      toast.error('Invalid item ID');
      return;
    }

    setUpdatingItems(prev => ({ ...prev, [itemId]: true }));

    try {
      await dispatch(removeItemFromCart(itemId)).unwrap(); // Changed from productId to itemId
      
      toast.success('Item removed from cart');
      logger.success('Item removed from cart', { itemId });
    } catch (error) {
      logger.error('Failed to remove item', error.message);
      toast.error('Failed to remove item from cart');
    } finally {
      setUpdatingItems(prev => ({ ...prev, [itemId]: false }));
    }
  }, [dispatch]);

  // Handle clear cart
  const handleClearCart = useCallback(async () => {
    if (!window.confirm('Are you sure you want to clear your cart?')) return;

    setLocalLoading(true);
    
    try {
      await dispatch(clearAllCartItems()).unwrap();
      toast.success('Cart cleared successfully');
      logger.success('Cart cleared');
    } catch (error) {
      logger.error('Failed to clear cart', error.message);
      toast.error('Failed to clear cart');
    } finally {
      setLocalLoading(false);
    }
  }, [dispatch]);

  // Handle checkout
  const handleCheckout = useCallback(() => {
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    navigate('/checkout');
  }, [items, navigate]);

  // Get component details for display
  const getComponentDetails = (item) => {
    if (!item.customization || item.customization.length === 0) {
      return null;
    }

    const product = item.productId;
    if (!product || !product.components) return null;

    return item.customization.map(custom => {
      const component = product.components.find(
        c => c._id.toString() === custom.componentId.toString()
      );
      
      return component ? {
        name: component.name,
        quantity: custom.quantity,
        unit: component.quantityUnit,
        isDefault: custom.quantity === component.defaultQuantity
      } : null;
    }).filter(Boolean);
  };

  // Loading states
  const isLoading = cartLoading || localLoading;

  // Empty cart state
  if (items.length === 0 && !isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-linear-to-br from-gray-50 to-gray-100 px-4">
        <div className="text-center">
          <div className="text-7xl mb-6">🛒</div>
          <h2 className="text-3xl font-bold text-gray-800 mb-3">Your cart is empty</h2>
          <p className="text-gray-500 mb-8 text-lg">Add some delicious items to get started!</p>
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-all shadow-lg"
          >
            <FaShoppingBag />
            Browse Shops
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      <div className="max-w-3xl mx-auto p-4 pb-32">
        {/* Header */}
        <div className="flex justify-between items-center mb-6 pt-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Your Cart</h1>
            <p className="text-gray-600 mt-1">
              {cartSummary.itemCount} {cartSummary.itemCount === 1 ? 'item' : 'items'}
            </p>
          </div>
          <button
            onClick={handleClearCart}
            disabled={isLoading}
            className="cursor-pointer flex items-center gap-2 text-red-500 hover:text-red-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <FaTrash /> Clear All
          </button>
        </div>

        {/* Cart Items */}
        <div className="space-y-4 mb-6">
          {items.map((item) => {
            const product = item.productId;
            const itemPrice = item.priceAtAdd || product?.price || item.price || 0;
            const customizationDetails = getComponentDetails(item);
            const isCustomizable = product?.productType === 'customizable';

            return (
              <div 
                key={item._id} 
                className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="flex p-2">
                  {/* Item Image */}
                  <div className="w-15 h-15 rounded-xl bg-gray-100 overflow-hidden shrink-0 mr-2">
                    {product?.image ? (
                      <img 
                        src={product.image} 
                        alt={product.name || item.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">
                        🍽️
                      </div>
                    )}
                  </div>

                  {/* Item Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-800 text-lg truncate">
                          {product?.name || item.name}
                        </h3>
                        
                        {/* Product Type Badge */}
                        <div className="flex items-center gap-2 mt-1">
                          {isCustomizable && (
                            <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium">
                              Customized
                            </span>
                          )}
                          {product?.isVeg && (
                            <span className="flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                              <FaLeaf className="text-xs" /> Veg
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <button
                        onClick={() => handleRemoveItem(item._id)}
                        disabled={isLoading || updatingItems[item._id]}
                        className="cursor-pointer text-red-500 hover:text-red-700 p-2 ml-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        aria-label={`Remove ${product?.name || item.name} from cart`}
                      >
                        <FaTrash />
                      </button>
                    </div>

                    {/* Customization Details */}
                    {customizationDetails && customizationDetails.length > 0 && (
                      <div className="bg-gray-50 rounded-lg p-3 mb-3 border border-gray-200">
                        <p className="text-xs font-semibold text-gray-700 mb-2">Your Customization:</p>
                        <div className="grid grid-cols-2 gap-2">
                          {customizationDetails.map((detail, idx) => (
                            <div key={idx} className="flex items-center gap-1 text-xs text-gray-600">
                              <span className="font-medium">{detail.name}:</span>
                              <span className={detail.isDefault ? 'text-gray-500' : 'text-orange-600 font-semibold'}>
                                {detail.quantity} {detail.unit}
                                {!detail.isDefault && ' ✨'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Price & Quantity Controls */}
                    <div className="flex items-center justify-between">
                      {/* Quantity Controls */}
                      <div className="flex items-center border-2 border-gray-300 rounded-lg">
                        <button
                          onClick={() => handleQuantityUpdate(item._id, item.quantity - 1)}
                          disabled={isLoading || updatingItems[item._id] || item.quantity <= 1}
                          className="px-3 py-2 text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <FaMinus className="text-xs" />
                        </button>
                        <span className="px-4 py-2 font-bold min-w-[50px] text-center">
                          {updatingItems[item._id] ? '...' : item.quantity}
                        </span>
                        <button
                          onClick={() => handleQuantityUpdate(item._id, item.quantity + 1)}
                          disabled={isLoading || updatingItems[item._id]}
                          className="px-3 py-2 text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          aria-label="Increase quantity"
                        >
                          <FaPlus className="text-xs" />
                        </button>
                      </div>

                      {/* Price */}
                      <div className="text-right">
                        <p className="text-sm text-gray-500">₹{itemPrice} each</p>
                        <p className="text-xl font-bold text-gray-800">
                          ₹{(itemPrice * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Cart Summary - Fixed at Bottom */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-2xl">
          <div className="max-w-3xl mx-auto p-4">
            {/* Summary Details */}
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({cartSummary.itemCount} items)</span>
                <span>₹{cartSummary.itemTotal.toFixed(2)}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">Delivery Fee</span>
                <span className={cartSummary.deliveryFee > 0 ? 'text-gray-800' : 'text-green-600 font-semibold'}>
                  {cartSummary.deliveryFee === 0 ? 'FREE 🎉' : `₹${cartSummary.deliveryFee.toFixed(2)}`}
                </span>
              </div>

              {cartSummary.itemTotal < 200 && cartSummary.itemTotal > 0 && (
                <div className="text-xs text-orange-600 bg-orange-50 p-2 rounded">
                  Add ₹{(200 - cartSummary.itemTotal).toFixed(2)} more for FREE delivery!
                </div>
              )}
              
              <div className="border-t pt-2">
                <div className="flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span className="text-gray-800">₹{cartSummary.toPay.toFixed(2)}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1 text-right">Inclusive of all taxes</p>
              </div>
            </div>

            {/* Checkout Button */}
            <button
              onClick={handleCheckout}
              disabled={isLoading || items.length === 0}
              className="cursor-pointer w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg flex items-center justify-center gap-2"
            >
              {isLoading ? (
                'Processing...'
              ) : (
                <>
                  Proceed to Checkout • ₹{cartSummary.toPay.toFixed(2)}
                  <span className="text-2xl">→</span>
                </>
              )}
            </button>

            {/* Continue Shopping Link */}
            <div className="mt-3 text-center">
              <Link
                to="/"
                className="inline-flex items-center text-gray-600 hover:text-gray-dark font-medium text-sm"
              >
                ← Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;