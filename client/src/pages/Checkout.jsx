import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router';
import { clearAllCartItems } from '../redux/slices/cartSlice';
import toast from 'react-hot-toast';
import { 
  FaMapMarkerAlt, 
  FaCreditCard, 
  FaPlus, 
  FaCheckCircle,
  FaUser,
  FaPhone,
  FaHome,
  FaBuilding,
  FaSpinner 
} from 'react-icons/fa';
import axiosClient from '../api/axios';
import { fetchAddresses, selectAddress } from '../redux/slices/addressSlice';
import logger from '../utils/logger';
import { validateCheckout, validatePayment } from '../utils/validators';

const Checkout = () => {
  const { items, total, shopId } = useSelector(state => state.cart);
  const { user } = useSelector(state => state.auth);

  // console.log("Checkout Rendered: ", { items, total, shopId, user });
  
  // Get addresses and selected address from Redux
  const { 
    savedAddresses, 
    selectedAddressId, 
    loading: addressLoading 
  } = useSelector((state) => state.address);

  

  const [paymentLoading, setPaymentLoading] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(null);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Fetch addresses on component mount
  useEffect(() => {
    dispatch(fetchAddresses());
  }, [dispatch]);

  // Set selected address when addresses are loaded
  useEffect(() => {
    if (savedAddresses && savedAddresses.length > 0) {
      // Find the default address first, then fallback to first address
      const defaultAddress = savedAddresses.find(addr => addr.isDefault);
      const firstAddress = savedAddresses[0];
      
      const addressToSelect = defaultAddress || firstAddress;
      
      if (addressToSelect) {
        setSelectedAddress(addressToSelect);
        dispatch(selectAddress(addressToSelect._id));
      }
    }
  }, [savedAddresses, dispatch]);

  // Update local state when Redux selectedAddressId changes
  useEffect(() => {
    if (selectedAddressId && savedAddresses.length > 0) {
      const address = savedAddresses.find(addr => addr._id === selectedAddressId);
      setSelectedAddress(address);
    }
  }, [selectedAddressId, savedAddresses]);

  // Address Selection Handler
  const handleAddressSelect = (address) => {
    setSelectedAddress(address);
    dispatch(selectAddress(address._id));
  };

  // Payment Handler
  const handlePayment = async () => {
    if (!user) {
      toast.error("Please login first");
      navigate('/login');
      return;
    }
    
    // VALIDATION: Ensure cart has items
    if (!items || items.length === 0) {
      toast.error("Your cart is empty");
      navigate('/');
      return;
    }
    
    // VALIDATION: Ensure address is selected
    if (!selectedAddress) {
      toast.error("Please select a delivery address");
      return;
    }

    // VALIDATION: Validate checkout form data
    const checkoutValidation = validateCheckout({
      fullName: selectedAddress.name,
      phone: selectedAddress.mobileNumber,
      email: user?.email || '',
      address: selectedAddress.fullAddress || selectedAddress.street,
      zipCode: selectedAddress.pincode,
      city: selectedAddress.city
    });

    if (!checkoutValidation.isValid) {
      const firstError = Object.values(checkoutValidation.errors)[0];
      toast.error(firstError);
      logger.warn('Checkout validation failed', checkoutValidation.errors);
      return;
    }

    setPaymentLoading(true);

    try {
      // Prepare order data to match server expectations
      const orderData = {
        shopId,
        items: items.map(item => ({
          product: item.productId || item.product?._id,
          quantity: item.quantity
        })),
        deliveryLocation: {
          address: selectedAddress.fullAddress ||
            `${selectedAddress.houseNumber || ''}${selectedAddress.buildingName ? ', ' + selectedAddress.buildingName : ''}${selectedAddress.street ? ', ' + selectedAddress.street : ''}, ${selectedAddress.area || ''}, ${selectedAddress.city || ''} - ${selectedAddress.pincode || ''}`,
          name: selectedAddress.name,
          mobileNumber: selectedAddress.mobileNumber,
          coordinates: selectedAddress.coordinates
            ? [selectedAddress.coordinates.lng, selectedAddress.coordinates.lat]
            : [selectedAddress.lng || 77.5946, selectedAddress.lat || 12.9716]
        }
      };

      logger.info('Creating order', orderData);

      // 1. Create Order on Server (server will recalc total for security)
      const { data } = await axiosClient.post('/orders', orderData);

      if (!data.success) {
        throw new Error(data.message || 'Order creation failed');
      }

      logger.success('Order created', data.order._id);

      // 2. Configure Razorpay with server-provided key and order id
      const options = {
        key: data.keyId || data.key || import.meta.env.VITE_RAZORPAY_KEY_ID || '',
        amount: data.order.totalAmount * 100,
        currency: 'INR',
        name: 'aPniDukaan',
        description: `Order #${String(data.order._id).slice(-6)}`,
        order_id: data.rzpOrderId,
        image: '/logo.png',
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: selectedAddress.mobileNumber || user?.phone || '9999999999'
        },
        notes: {
          orderId: data.order._id,
          addressId: selectedAddress._id
        },
        theme: { color: '#FF5200' },
        handler: async function (response) {
          // Verify payment with server
          try {
            setPaymentLoading(true);

            // Validate payment data before sending
            const paymentValidation = validatePayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature
            });

            if (!paymentValidation.isValid) {
              throw new Error('Invalid payment response data');
            }

            logger.info('Verifying payment', { orderId: data.order._id });

            await axiosClient.post('/orders/verify', {
              orderId: data.order._id,
              rzpPaymentId: response.razorpay_payment_id,
              rzpSignature: response.razorpay_signature,
              rzpOrderId: response.razorpay_order_id
            });

            toast.success('Payment successful');
            logger.success('Payment verified', data.order._id);
            dispatch(clearAllCartItems());
            navigate(`/order-success/${data.order._id}`);
          } catch (err) {
            logger.error('Payment verification failed', err.message);
            toast.error('Payment verification failed. Contact support.');
          } finally {
            setPaymentLoading(false);
          }
        },
        modal: {
          ondismiss: function () {
            toast.error('Payment cancelled');
            setPaymentLoading(false);
          }
        }
      };

      const rzp1 = new window.Razorpay(options);

      rzp1.on('payment.failed', function (response) {
        logger.error('Razorpay payment failed', response.error);
        toast.error(`Payment Failed: ${response.error.description || 'Unknown error'}`);
        setPaymentLoading(false);
      });

      rzp1.open();

    } catch (error) {
      logger.error('Checkout error', error.message);
      toast.error(error.response?.data?.message || 'Checkout Failed. Please try again.');
      setPaymentLoading(false);
    }
  };

  // Format address for display
  const formatAddress = (addr) => {
    return (
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="font-semibold text-gray-800">{addr.label || "Home"}</span>
          {addr.isDefault && (
            <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
              Default
            </span>
          )}
        </div>
        <p className="text-sm font-medium text-gray-700 flex items-center gap-1">
          <FaUser size={12} /> {addr.name}
        </p>
        <p className="text-sm font-medium text-gray-700 flex items-center gap-1">
          <FaPhone size={12} /> {addr.mobileNumber}
        </p>
        <p className="text-sm text-gray-600 mt-1">
          <FaHome size={12} className="inline mr-1" />
          {addr.houseNumber}
          {addr.buildingName && `, ${addr.buildingName}`}
          {addr.street && `, ${addr.street}`}
        </p>
        <p className="text-sm text-gray-600">
          <FaBuilding size={12} className="inline mr-1" />
          {addr.area}, {addr.city} - {addr.pincode}
        </p>
        {addr.landmark && (
          <p className="text-sm text-gray-500 mt-1">
            Landmark: {addr.landmark}
          </p>
        )}
      </div>
    );
  };

  // simmer effect 
  if (addressLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="animate-spin text-4xl text-orange-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading addresses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 pb-24">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-6 text-gray-800">Checkout</h1>

        {/* items length check */}
          {items.length > 0 ? (
            <div className="card p-4 mb-4">
              <h2 className="font-bold text-gray-700 mb-3">Order Summary</h2>
              <div className="space-y-3">
                {items.map((item, index) => (
                  <div key={index} className="flex items-center gap-3 py-2 border-b">
                    <div className="w-14 h-14 bg-gray-100 rounded overflow-hidden shrink-0">
                      {item.productId?.image ? (
                        <img src={item.productId?.image} alt={item.productId.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300">N/A</div>
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{item.productId?.name || 'Product'}</p>
                      <p className="text-sm muted">Qty: {item.quantity} * ₹{item?.productId?.price}</p>
                    </div>
                    <div className="font-semibold">₹{item?.productId?.price * item.quantity}</div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between font-bold text-xl mt-4 pt-4 border-t">
                <span className="text-lg">Total</span>
                <span className="text-2xl">₹{total}</span>
              </div>
            </div>
          ) : (
          <div className="text-center py-10 bg-white rounded-xl shadow-sm">
            <p className="text-gray-600 mb-4">Your cart is empty</p>
            <button
              onClick={() => navigate('/')}
              className="cursor-pointer bg-orange-600 text-white px-6 py-2 rounded-lg hover:bg-orange-700"
            >
              Continue Shopping
            </button>
          </div>
        )}

        {/* Address Section */}
        {items.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-gray-700 flex items-center gap-2">
                <FaMapMarkerAlt className="text-orange-600" /> Delivery Address
              </h2>
              <button 
                onClick={() => navigate('/address')}
                className="cursor-pointer text-sm text-orange-600 font-semibold hover:text-orange-800 flex items-center gap-1"
              >
                <FaPlus size={12} /> Add New Address
              </button>
            </div>

            {savedAddresses.length > 0 ? (
              <div className="space-y-3">
                {savedAddresses.map((addr) => (
                  <div 
                    key={addr._id}
                    onClick={() => handleAddressSelect(addr)}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all flex justify-between items-start ${
                      selectedAddress?._id === addr._id 
                      ? 'border-green-500 bg-green-50' 
                      : 'border-gray-100 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex-1">
                      {formatAddress(addr)}
                    </div>
                    
                    <div className="ml-4">
                      {selectedAddress?._id === addr._id ? (
                        <FaCheckCircle className="text-green-600" size={20} />
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                <FaMapMarkerAlt className="text-4xl text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 mb-4">No addresses found</p>
                <button 
                  onClick={() => navigate('/address')}
                  className="bg-gray-800 text-white px-6 py-2 rounded-lg text-sm hover:bg-black cursor-pointer"
                >
                  Add Your First Address
                </button>
              </div>
            )}
          </div>
        )}

        {/* Payment Button */}
        {items.length > 0 && (
          <button 
            onClick={handlePayment}
            disabled={paymentLoading || !selectedAddress}
            className={`cursor-pointer w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-colors ${
              paymentLoading || !selectedAddress
              ? 'bg-gray-400 cursor-not-allowed text-gray-100' 
              : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            {paymentLoading ? (
              <>
                <FaSpinner className="animate-spin" /> Processing...
              </>
            ) : (
              <>
                <FaCreditCard /> 
                {!selectedAddress ? "Select Address to Continue" : `Pay ₹${total}`}
              </>
            )}
          </button>
        )}

        {/* Security Note */}
        <p className="text-xs text-gray-500 text-center mt-4">
          Your payment is secure and encrypted. We don't store your card details.
        </p>
      </div>
    </div>
  );
};

export default Checkout;