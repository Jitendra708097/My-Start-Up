import { useEffect, useState } from 'react';
import axiosClient from '../api/axios';
import { Link, useNavigate } from 'react-router';
import { FaArrowLeft, FaBox, FaClock, FaCheckCircle } from 'react-icons/fa';
import { Dialog } from '@headlessui/react'
import CustomerReview from '../components/Reviews/customerReview';
import logger from '../utils/logger';

const statusColors = {
  CREATED: 'bg-blue-100 text-blue-700',
  WAITING_FOR_VENDOR: 'bg-yellow-100 text-yellow-700',
  CONFIRMED: 'bg-purple-100 text-purple-700',
  OUT_FOR_DELIVERY: 'bg-orange-100 text-orange-700',
  DELIVERED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

const statusIcons = {
  CREATED: <FaBox className="text-blue-600" />,
  WAITING_FOR_VENDOR: <FaClock className="text-yellow-600" />,
  CONFIRMED: <FaCheckCircle className="text-purple-600" />,
  OUT_FOR_DELIVERY: <FaCheckCircle className="text-orange-600" />,
  DELIVERED: <FaCheckCircle className="text-green-600" />,
  CANCELLED: <FaCheckCircle className="text-red-600" />,
};

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await axiosClient.get('/orders/my');
        setOrders(res.data.data || []);
        logger.info("My Orders:",res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
        logger.error("Error: ",err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  // loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600 font-medium">Loading your orders...</p>
        </div>
      </div>
    );
  }

  // Back button 
  if (error) {
    return (
      <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <button onClick={() => navigate(-1)} className="cursor-pointer flex items-center gap-2 text-gray-600 hover:text-primary mb-6">
            <FaArrowLeft /> Back
          </button>
          <div className="bg-red-100 text-red-700 p-4 rounded-lg font-medium">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <button onClick={() => navigate(-1)} className="cursor-pointer flex items-center gap-2 text-gray-600 hover:text-primary mb-6 transition">
          <FaArrowLeft /> Back
        </button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">My Orders</h1>
          <p className="text-gray-600 mt-1">{orders.length} order{orders.length !== 1 ? 's' : ''}</p>
        </div>

        {/* Orders List */}
        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <FaBox className="text-6xl text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">No orders yet</h3>
            <p className="text-gray-600 mb-6">Start ordering from your favorite shops to see your order history here</p>
            <Link to="/" className="cursor-pointer inline-block px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:opacity-90 transition">
              Browse Shops
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-white rounded-xl shadow-md hover:shadow-lg transition p-5 sm:p-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  {/* Order Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-bold text-gray-800">
                        Order #{order._id.slice(-8).toUpperCase()}
                      </h3>
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${statusColors[order.orderStatus] || 'bg-gray-100 text-gray-700'}`}>
                        {order.orderStatus?.replace(/_/g, ' ') || 'Pending'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">🏪 {order.shopId?.name || 'Shop'}</p>
                    <p className="text-sm text-gray-600 mb-2">💰 ₹{order.totalAmount}</p>
                    <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>

                  {/* Action Button */}
                  <div className="flex gap-2">
                    <Link
                      to={`/track/${order._id}`}
                      className="cursor-pointer px-4 py-2 bg-slate-600 hover:opacity-90 text-white rounded-lg font-semibold transition text-sm"
                    >
                      Track Order
                    </Link>
                  </div>
                </div>

                {/* Items Preview */}
                {order.items && order.items.length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-xs font-semibold text-gray-600 mb-2">Items ({order.items.length})</p>
                    <div className="flex flex-wrap gap-2">
                      {order.items.map((item, idx) => (
                        <span key={idx} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                          {item.name} ×{item.quantity}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <button 
                  onClick={() => {
                  setSelectedItem(order);
                  setIsReviewOpen(true);
                }}
                  className="text-blue-600 font-medium text-sm hover:underline cursor-pointer pt-4"
              >
                 Rate Order
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

       {/* Here i am calling a customerReview component. */}
      <Dialog open={isReviewOpen} onClose={() => setIsReviewOpen(false)}>
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-8 mt-15">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto relative">
             <button 
               onClick={() => setIsReviewOpen(false)}
               className="cursor-pointer absolute top-4 right-4 text-gray-400 hover:text-gray-600"
             >
               ✕
             </button>
             
             {/* Pass the specific ID so backend knows what is being rated */}
             <CustomerReview 
               targetId={selectedItem?.id} 
               targetType="order"
               onSuccess={() => {
                 setIsReviewOpen(false);
                 // Refresh order list to hide button
               }}
               shopId={selectedItem?.shopId?._id}
               orderId={selectedItem?._id}
               productId={selectedItem?.items[0]?.productId}
               userId={selectedItem?.userId}
             />
          </div>
        </div>
      </Dialog>

    </div>
  );
};

export default MyOrders;
