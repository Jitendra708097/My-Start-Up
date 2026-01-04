import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { addToCartItems } from '../redux/slices/cartSlice';
import toast from 'react-hot-toast';
import axiosClient from '../api/axios';
import { FaArrowLeft, FaStar } from 'react-icons/fa';

const ShopMenu = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [shop, setShop] = useState(null);
  const [error, setError] = useState(null);
  const dispatch = useDispatch();
  const currentShopIdInCart = useSelector(state => state.cart.shopId);

  // Fetch Shop Menu on Load
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        // Fetch shop menu and details by slug
        const res = await axiosClient.get(`/shops/${slug}/menu`);
        setProducts(res.data.data.products || []);
        setShop(res.data.data.shop);
      } catch (err) {
        if (err.response?.status === 404) {
          setError('Shop not found. This shop may have closed or been removed.');
        } else {
          setError(err.message || 'Failed to load shop menu');
          toast.error('Failed to load menu');
        }
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug]);

  const [addingId, setAddingId] = useState(null);

  // Add to Cart Handler
  const handleAdd = async (product) => {
    // Check if shop is open
    if (shop && !shop.isOpen) {
      toast.error('This shop is currently closed');
      return;
    }
    
    if (currentShopIdInCart && currentShopIdInCart !== shop?._id) {
      if (!window.confirm('Start new basket? Adding this will clear your previous cart.')) return;
    }

    try {
      setAddingId(product._id);
      await dispatch(addToCartItems({ productId: product._id, quantity: 1 })).unwrap?.() || await dispatch(addToCartItems({ productId: product._id, quantity: 1 }));
      toast.success('Added to cart!');
    } catch (err) {
      console.error('Add to cart failed', err);
      toast.error(err?.message || 'Could not add to cart');
    } finally {
      setAddingId(null);
    }
  };

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600 font-medium">Loading menu...</p>
        </div>
      </div>
    );
  }
  
  // Show error state when shop not found or error occurred
  if (error) {
    return (
      <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 flex items-center justify-center pb-20">
        <div className="max-w-md w-full mx-4 bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="text-6xl text-red-300 mx-auto mb-4">❌</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Shop Not Found</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="cursor-pointer w-full bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 pb-20">
      {/* Shop Closed Alert */}
      {shop && !shop.isOpen && (
        <div className="bg-red-50 border-b-2 border-red-300">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
            <span className="text-2xl">🕐</span>
            <div>
              <p className="font-semibold text-red-700">{shop.name} is currently closed</p>
              <p className="text-sm text-red-600">Opens {shop.openTime || 'later today'}</p>
            </div>
          </div>
        </div>
      )}
      
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white border-b shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="cursor-pointer flex items-center gap-2 text-gray-600 hover:text-primary transition font-medium"
          >
            <FaArrowLeft /> Back
          </button>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800">{shop?.name || 'Menu'}</h1>
          <div className="w-12"></div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        {products.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="text-6xl text-gray-300 mx-auto mb-4">📦</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No items available</h3>
            <p className="text-gray-600">Check back later for menu updates</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map(p => (
              <div
                key={p._id}
                className="bg-white rounded-2xl shadow-md hover:shadow-xl transition overflow-hidden group"
              >
                {/* Product Image */}
                <div className="relative h-48 bg-gray-100 overflow-hidden">
                  {p.image ? (
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                      <span className="text-5xl">🍽️</span>
                    </div>
                  )}
                  {/* Category Badge */}
                  <div className="absolute top-3 left-3">
                    <span className="bg-amber-300 text-white text-xs font-bold px-3 py-1 rounded-full">
                      {p.category || 'Food'}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  {/* Name */}
                  <h3 className="font-bold text-gray-900 text-lg line-clamp-2">{p.name}</h3>

                  {/* Description */}
                  {p.description && (
                    <p className="text-sm text-gray-600 mt-2 line-clamp-2">{p.description}</p>
                  )}

                  {/* Price & Rating */}
                  <div className="flex items-center justify-between mt-4 mb-4">
                    <div className="text-xl font-bold text-gray-600">₹{p.price}</div>
                    <div className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-lg">
                      <FaStar className="text-yellow-400" size={14} />
                      <span className="text-sm font-semibold text-gray-700">4.5</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">

                    {/* view details button  */}
                    <button
                      onClick={() => navigate(`/product/${p._id}`)}
                      className="cursor-pointer flex-1 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition text-sm"
                    >
                      View Details
                    </button>

                    {/* Add item to cart button */}
                    <button
                      onClick={() => handleAdd(p)}
                      className={`flex-1 px-3 py-2 rounded-lg font-semibold transition text-sm ${
                        shop && !shop.isOpen
                          ? 'bg-gray-200 text-gray-900 cursor-not-allowed'
                          : addingId === p._id
                          ? 'bg-gray-100 text-gray-500 border border-primary cursor-pointer'
                          : 'bg-green-400 text-white hover:opacity-90 cursor-pointer'
                      }`}
                      disabled={addingId === p._id || (shop && !shop.isOpen)}
                    >
                      {shop && !shop.isOpen ? 'Shop Closed' : addingId === p._id ? 'Adding...' : 'Add'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShopMenu;