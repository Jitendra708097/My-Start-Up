import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { addToCartItems } from '../redux/slices/cartSlice';
import toast from 'react-hot-toast';
import axiosClient from '../api/axios';
import { FaArrowLeft, FaStar, FaCheck, FaClock, FaLeaf, FaMinus, FaPlus } from 'react-icons/fa';
import ReviewsList from '../components/Reviews/ReviewList';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const currentShopIdInCart = useSelector(state => state.cart.shopId);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const [customization, setCustomization] = useState({});
  const [calculatedPrice, setCalculatedPrice] = useState(0);

  // Fetch Product Details 
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await axiosClient.get('/products/');
        const foundProduct = res.data.products?.find(p => p._id === id);
        if (foundProduct) {
          setProduct(foundProduct);
          
          // Initialize customization with default quantities
          if (foundProduct.productType === 'customizable' && foundProduct.components) {
            const defaultCustomization = {};
            foundProduct.components.forEach(component => {
              defaultCustomization[component._id] = component.defaultQuantity;
            });
            setCustomization(defaultCustomization);
          }
          
          setCalculatedPrice(foundProduct.price);
        } else {
          setError('Product not found');
        }
      } catch (err) {
        console.error('Failed to load product', err);
        setError('Failed to load product details');
        toast.error('Could not load product');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProduct();
  }, [id]);

  // Calculate price when customization changes
  useEffect(() => {
    if (product?.productType === 'customizable' && product.components) {
      let totalPrice = product.price;
      
      product.components.forEach(component => {
        const selectedQty = customization[component._id] || component.defaultQuantity;
        const diff = selectedQty - component.defaultQuantity;
        
        if (diff > 0) {
          totalPrice += diff * component.additionalPricePerUnit;
        }
      });
      
      setCalculatedPrice(totalPrice);
    }
  }, [customization, product]);

  //  Handle component quantity change
  const handleComponentChange = (componentId, change) => {
    const component = product.components.find(c => c._id === componentId);
    if (!component) return;

    const currentQty = customization[componentId] || component.defaultQuantity;
    const newQty = Math.max(component.minQuantity, Math.min(component.maxQuantity, currentQty + change));
    setCustomization(prev => ({
      ...prev,
      [componentId]: newQty
    }));
  };

  //  Add to Cart Handler
  const handleAddToCart = async () => {
    if (currentShopIdInCart && currentShopIdInCart !== product?.shopId) {
      if (!window.confirm('Start new basket? Adding this will clear your previous cart.')) return;
    }

    try {
      setAdding(true);
      
      // Prepare cart item data
      const cartItemData = {
        productId: product._id,
        quantity,
        ...(product.productType === 'customizable' && {
          customization: Object.entries(customization).map(([componentId, qty]) => ({
            componentId,
            quantity: qty
          })),
          customPrice: calculatedPrice
        })
      };

      await dispatch(addToCartItems(cartItemData)).unwrap?.() || await dispatch(addToCartItems(cartItemData));
      toast.success(`Added ${quantity} item(s) to cart!`);
      setQuantity(1);
    } catch (err) {
      console.error('Add to cart failed', err);
      toast.error(err?.message || 'Could not add to cart');
    } finally {
      setAdding(false);
    }
  };

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-b-blue-200 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600 font-medium">Loading product...</p>
        </div>
      </div>
    );
  }

  // Error State 
  if (error || !product) {
    return (
      <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <button onClick={() => navigate(-1)} className="cursor-pointer flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6">
            <FaArrowLeft /> Back
          </button>
          <div className="bg-red-100 text-red-700 p-4 rounded-lg font-medium">{error || 'Product not found'}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 pb-20">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white border-b shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="cursor-pointer flex items-center gap-2 text-gray-600 hover:text-gray-800 transition font-medium"
          >
            <FaArrowLeft /> Back
          </button>
          <h1 className="text-lg font-bold text-gray-800 flex-1 text-center">Product Details</h1>
          <div className="w-12"></div>
        </div>
      </div>

      {/* Product Details */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 sm:p-8">
            {/* Product Image */}
            <div className="flex items-center justify-center">
              <div className="w-full aspect-square bg-gray-100 rounded-2xl overflow-hidden flex items-center justify-center">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-7xl">🍽️</span>
                )}
              </div>
            </div>

            {/* Product Info */}
            <div className="flex flex-col justify-between">
              {/* Category Badge & Type */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="inline-block bg-blue-600 text-white text-xs font-bold px-4 py-1 rounded-full">
                    {product.category || 'Food'}
                  </div>
                  {product.productType === 'customizable' && (
                    <div className="inline-block bg-orange-500 text-white text-xs font-bold px-4 py-1 rounded-full">
                      Customizable
                    </div>
                  )}
                  {product.isVeg && (
                    <div className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full">
                      <FaLeaf className="text-xs" /> Veg
                    </div>
                  )}
                </div>

                {/* Name */}
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">{product.name}</h1>

                {/* Rating */}
                <div className="flex items-center gap-2 mb-6">
                  <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1 rounded-lg">
                    <FaStar className="text-yellow-400" />
                    <span className="font-bold text-gray-800">{product.averageRating || 4.5}</span>
                    <span className="text-sm text-gray-600">({product.totalRatings || 142} reviews)</span>
                  </div>
                </div>

                {/* Price */}
                <div className="mb-6">
                  <p className="text-gray-600 text-sm font-medium mb-1">
                    {product.productType === 'customizable' ? 'Total Price' : 'Price'}
                  </p>
                  {product.productType === 'customizable' && calculatedPrice !== product.price && (
                    <div className="flex items-baseline gap-2">
                      <p className="text-2xl font-semibold text-gray-400 line-through">₹{product.price}</p>
                      <p className="text-5xl font-bold text-gray-800">₹{calculatedPrice}</p>
                    </div>
                  )}
                  {(product.productType !== 'customizable' || calculatedPrice === product.price) && (
                    <p className="text-5xl font-bold text-gray-800">₹{product.price}</p>
                  )}
                </div>

                {/* Description */}
                <div className="mb-6">
                  <p className="text-gray-600 text-sm font-medium mb-2">Description</p>
                  <p className="text-gray-700 leading-relaxed">
                    {product.description || 'No description available'}
                  </p>
                </div>

                {/* NEW: Customization Section */}
                {product.productType === 'customizable' && product.components && product.components.length > 0 && (
                  <div className="mb-8">
                    <p className="text-gray-800 text-lg font-bold mb-4">Customize Your Plate</p>
                    <div className="space-y-3">
                      {product.components.map((component) => {
                        const currentQty = customization[component._id] || component.defaultQuantity;
                        const isAtMin = currentQty <= component.minQuantity;
                        const isAtMax = currentQty >= component.maxQuantity;
                        const extraQty = Math.max(0, currentQty - component.defaultQuantity);

                        return (
                          <div key={component._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <p className="font-semibold text-gray-800">{component.name}</p>
                                {!component.isRemovable && (
                                  <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">Required</span>
                                )}
                              </div>
                              <p className="text-xs text-gray-500 mt-1">
                                {component.quantityUnit} • Default: {component.defaultQuantity}
                                {component.additionalPricePerUnit > 0 && extraQty > 0 && (
                                  <span className="text-orange-600 font-medium ml-1">
                                    (+₹{component.additionalPricePerUnit} × {extraQty} = ₹{component.additionalPricePerUnit * extraQty})
                                  </span>
                                )}
                              </p>
                            </div>
                            <div className="flex items-center gap-3 ml-4">
                              <button
                                onClick={() => handleComponentChange(component._id, -1)}
                                disabled={isAtMin}
                                className={`cursor-pointer w-8 h-8 rounded-full flex items-center justify-center transition ${
                                  isAtMin
                                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                    : 'bg-red-500 text-white hover:bg-red-600'
                                }`}
                              >
                                <FaMinus className="text-xs" />
                              </button>
                              <span className="font-bold text-lg text-gray-800 w-8 text-center">{currentQty}</span>
                              <button
                                onClick={() => handleComponentChange(component._id, 1)}
                                disabled={isAtMax}
                                className={`cursor-pointer w-8 h-8 rounded-full flex items-center justify-center transition ${
                                  isAtMax
                                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                    : 'bg-green-500 text-white hover:bg-green-600'
                                }`}
                              >
                                <FaPlus className="text-xs" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Features */}
                <div className="grid grid-cols-2 gap-3 mb-8">
                  <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg">
                    <FaLeaf className="text-green-600" />
                    <div>
                      <p className="text-xs text-gray-600">Fresh</p>
                      <p className="font-semibold text-gray-800">Quality</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg">
                    <FaClock className="text-blue-600" />
                    <div>
                      <p className="text-xs text-gray-600">{product.prepTime || 30} min</p>
                      <p className="font-semibold text-gray-800">Delivery</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quantity & Add to Cart */}
              <div className="space-y-4">
                {/* Quantity Selector */}
                <div className="flex items-center gap-4">
                  <p className="text-sm font-bold text-gray-700">Quantity:</p>
                  <div className="flex items-center border-2 border-gray-300 rounded-lg">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="cursor-pointer px-4 py-2 text-gray-600 hover:bg-gray-100 transition"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, Math.min(product.maxOrderQuantity || 10, parseInt(e.target.value) || 1)))}
                      className="w-12 text-center font-bold border-0 outline-none"
                      max={product.maxOrderQuantity || 10}
                    />
                    <button
                      onClick={() => setQuantity(Math.min(product.maxOrderQuantity || 10, quantity + 1))}
                      className="cursor-pointer px-4 py-2 text-gray-600 hover:bg-gray-100 transition"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Total Price Preview */}
                {quantity > 1 && (
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-600">Total for {quantity} items:</p>
                    <p className="text-2xl font-bold text-gray-800">₹{calculatedPrice * quantity}</p>
                  </div>
                )}

                {/* Add to Cart Button */}
                <button
                  onClick={handleAddToCart}
                  disabled={adding || !product.isAvailable}
                  className={`cursor-pointer w-full py-4 rounded-xl font-bold text-lg transition flex items-center justify-center gap-2 ${
                    adding || !product.isAvailable
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:opacity-90 shadow-lg'
                  }`}
                >
                  {!product.isAvailable ? 'Out of Stock' : adding ? 'Adding to Cart...' : 'Add to Cart'}
                </button>

                {/* Continue Shopping */}
                <button
                  onClick={() => navigate(-1)}
                  className="cursor-pointer w-full py-3 rounded-xl font-bold border-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl p-4 text-center shadow-sm">
            <FaCheck className="text-green-600 text-2xl mx-auto mb-2" />
            <p className="font-semibold text-gray-800">Premium Quality</p>
            <p className="text-sm text-gray-600">Hand-picked & verified</p>
          </div>
          <div className="bg-white rounded-xl p-4 text-center shadow-sm">
            <FaClock className="text-blue-600 text-2xl mx-auto mb-2" />
            <p className="font-semibold text-gray-800">Fast Delivery</p>
            <p className="text-sm text-gray-600">{product.prepTime || 30}-{(product.prepTime || 30) + 15} minutes</p>
          </div>
          <div className="bg-white rounded-xl p-4 text-center shadow-sm">
            <FaLeaf className="text-orange-600 text-2xl mx-auto mb-2" />
            <p className="font-semibold text-gray-800">Fresh Products</p>
            <p className="text-sm text-gray-600">Daily sourced items</p>
          </div>
        </div>
      </div>

      {/* Rating and Reviews of product. */}
      <div>
        <ReviewsList />
      </div>
    </div>
  );
};

export default ProductDetail;