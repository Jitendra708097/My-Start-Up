import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import axiosClient from '../api/axios';
import { FaArrowLeft, FaBox, FaClock, FaTruck, FaCheckCircle, FaHome, FaMapMarkerAlt } from 'react-icons/fa';

const TrackOrder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // From Here fetching order details from server for order tracking. 
  useEffect(() => {
    const fetchTrack = async () => {
      try {
        const res = await axiosClient.get(`/orders/track/${id}`);
        setOrder(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchTrack();
  }, [id]);

  // loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600 font-medium">Tracking your order...</p>
        </div>
      </div>
    );
  }

  // error state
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

  const statusSteps = [
    { key: 'CREATED', label: 'Order Placed', icon: FaBox },
    { key: 'WAITING_FOR_VENDOR', label: 'Confirmed', icon: FaClock },
    { key: 'CONFIRMED', label: 'Preparing', icon: FaClock },
    { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', icon: FaTruck },
    { key: 'DELIVERED', label: 'Delivered', icon: FaCheckCircle },
  ];

  const currentStepIndex = statusSteps.findIndex((s) => s.key === order?.status);
  const isDelivered = order?.status === 'DELIVERED';
  const isCancelled = order?.status === 'CANCELLED';

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <button onClick={() => navigate(-1)} className="cursor-pointer flex items-center gap-2 text-gray-600 hover:text-primary mb-6 transition">
          <FaArrowLeft /> Back
        </button>

        {/* Order Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Track Order</h1>
              <p className="text-gray-600">Order #{id?.slice(-8).toUpperCase()}</p>
            </div>
            <div className={`px-4 py-2 rounded-full font-bold text-center ${
              isCancelled ? 'bg-red-100 text-red-700' :
              isDelivered ? 'bg-green-100 text-green-700' :
              'bg-blue-100 text-blue-700'
            }`}>
              {isCancelled ? '❌ Cancelled' : isDelivered ? '✅ Delivered' : '⏳ In Progress'}
            </div>
          </div>
        </div>

        {/* Status Timeline */}
        {!isCancelled && (
          <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-6">
            <h3 className="font-bold text-gray-800 mb-6 text-lg">Order Status</h3>
            <div className="relative">
              {/* Progress Line */}
              <div className="absolute left-4 sm:left-6 top-0 bottom-0 w-1 bg-gray-200"></div>
              {currentStepIndex >= 0 && (
                <div
                  className="absolute left-4 sm:left-6 top-0 w-1 bg-pink-600 transition-all duration-500"
                  style={{ height: `${((currentStepIndex + 1) / statusSteps.length) * 100}%` }}
                ></div>
              )}

              {/* Steps */}
              <div className="relative space-y-6">
                {statusSteps.map((step, idx) => {
                  const StepIcon = step.icon;
                  const isCompleted = idx <= currentStepIndex;
                  const isCurrent = idx === currentStepIndex;

                  return (
                    <div key={step.key} className="flex items-start gap-4">
                      <div
                        className={`shrink-0 w-12 h-12 rounded-full flex items-center justify-center font-bold text-white z-10 relative transition ${
                          isCompleted ? 'bg-primary' : 'bg-gray-300'
                        }`}
                      >
                        <StepIcon />
                      </div>
                      <div className={`pt-1.5 ${isCurrent ? 'font-bold text-gray-800' : 'text-gray-600'}`}>
                        <p className="font-semibold">{step.label}</p>
                        {isCurrent && <p className="text-sm text-primary">Current step</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Order Details */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">
          <h3 className="font-bold text-gray-800 mb-6 text-lg">Order Details</h3>

          <div className="space-y-4">
            {/* Shop Info */}
            {order?.shop && (
              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Shop</p>
                <p className="font-semibold text-gray-800">{order.shop.name}</p>
                <p className="text-sm text-gray-600">{order.shop.address}</p>
              </div>
            )}

            {/* Payment Status */}
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Payment Status</p>
              <div className={`inline-block px-3 py-1 rounded-full font-semibold text-sm ${
                order?.paymentStatus === 'PAID' ? 'bg-green-100 text-green-700' :
                order?.paymentStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                'bg-red-100 text-red-700'
              }`}>
                {order?.paymentStatus}
              </div>
            </div>

            {/* Driver Info */}
            {order?.driver && (
              <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">🚗 Driver</p>
                <p className="font-semibold text-gray-800">{order.driver.name}</p>
              </div>
            )}

            {/* Delivery Address */}
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-2">
                <FaMapMarkerAlt /> Delivery Address
              </p>
              <p className="text-gray-800 font-medium">{order?.deliveryLocation?.address}</p>
            </div>

            {/* Order Date */}
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Ordered On</p>
              <p className="text-gray-800 font-medium">{new Date(order?.createdAt).toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackOrder;
