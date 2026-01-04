import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import io from 'socket.io-client';
import toast from 'react-hot-toast';
import { FaCheck, FaTimes, FaSpinner, FaUser, FaPhone } from 'react-icons/fa';
import api from '../../api/axios';

// Ensure this matches your backend URL
const socket = io('http://localhost:5000'); 

const OrderManager = () => {
  const { user } = useSelector(state => state.auth);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();

    // Socket Listener
    socket.on('new_order', (newOrder) => {
      toast('🔔 New Order Received!', { icon: '🥘', duration: 4000 });
      setOrders(prev => [newOrder, ...prev]);
    });

    return () => socket.off('new_order');
  }, [user]);

  const fetchOrders = async () => {
    try {
      const endpoint = user?.shopId ? `/orders/shop/${user.shopId}` : `/orders/shop/me`;
      const { data } = await api.get(endpoint);
      setOrders(data.data || []);
      
      // Join Socket Room
      const room = user?.shopId ? `shop_${user.shopId}` : `shop_${data.shopId}`;
      if(room) socket.emit('join_room', room);

    } catch (err) {
      console.error(err);
      toast.error("Could not fetch orders");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, action) => {
    try {
      // action: 'ACCEPT', 'REJECT', 'READY'
      await api.post('/orders/vendor-action', { orderId, action });
      
      toast.success(`Order marked as ${action}`);
      
      // Optimistic UI Update
      setOrders(prev => prev.map(o => {
        if (o._id === orderId) {
            let newStatus = o.orderStatus;
            if(action === 'ACCEPT') newStatus = 'PREPARING';
            if(action === 'REJECT') newStatus = 'CANCELLED';
            if(action === 'READY') newStatus = 'READY_FOR_PICKUP';
            return { ...o, orderStatus: newStatus };
        }
        return o;
      }));

    } catch (err) {
      toast.error("Action Failed");
    }
  };

  if (loading) return <div className="flex justify-center p-10"><FaSpinner className="animate-spin text-3xl text-green-600"/></div>;

  return (
    <div className="space-y-6">
      {orders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl shadow-sm">
           <p className="text-gray-500 text-lg">No active orders right now.</p>
        </div>
      ) : (
        orders.map(order => (
          <div key={order._id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            
            {/* Order Header */}
            <div className="flex flex-col md:flex-row justify-between md:items-start gap-4 mb-4 border-b border-gray-100 pb-4">
              <div>
                <div className="flex items-center gap-3 mb-1">
                   <h3 className="font-bold text-lg text-gray-800">Order #{order._id.slice(-6).toUpperCase()}</h3>
                   <span className={`px-2 py-1 rounded text-xs font-bold 
                      ${order.orderStatus === 'WAITING_FOR_VENDOR' ? 'bg-yellow-100 text-yellow-700' : ''}
                      ${order.orderStatus === 'PREPARING' ? 'bg-blue-100 text-blue-700' : ''}
                      ${order.orderStatus === 'CANCELLED' ? 'bg-red-100 text-red-700' : ''}
                      ${order.orderStatus === 'COMPLETED' ? 'bg-green-100 text-green-700' : ''}
                   `}>
                      {order.orderStatus.replace(/_/g, " ")}
                   </span>
                </div>
                <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleString()}</p>
                
                {/* Customer Details */}
                <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                    <span className="flex items-center gap-1"><FaUser size={12}/> {order.user?.name || "Customer"}</span>
                    <span className="flex items-center gap-1"><FaPhone size={12}/> {order.user?.phone || "N/A"}</span>
                </div>
              </div>

              <div className="text-right">
                <p className="text-2xl font-bold text-gray-800">₹{order.totalAmount}</p>
                <p className="text-xs font-bold text-green-600 uppercase tracking-wide">{order.paymentStatus}</p>
              </div>
            </div>

            {/* Order Items */}
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
               {order.items.map((item, idx) => (
                 <div key={idx} className="flex justify-between items-center py-2 border-b border-gray-200 last:border-0">
                    <div className="flex items-center gap-3">
                       <span className="bg-white border border-gray-300 w-8 h-8 flex items-center justify-center rounded font-bold text-sm text-gray-700">
                         {item.quantity}x
                       </span>
                       <span className="text-gray-700 font-medium">{item.name}</span>
                    </div>
                    <span className="text-gray-600">₹{item.price * item.quantity}</span>
                 </div>
               ))}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3">
              {order.orderStatus === 'WAITING_FOR_VENDOR' && (
                <>

                {/* Reject button  */}
                  <button 
                    onClick={() => handleStatusUpdate(order._id, 'REJECT')}
                    className="cursor-pointer px-6 py-2 border border-red-500 text-red-600 rounded-lg font-semibold hover:bg-red-50 transition"
                  >
                    Reject
                  </button>

                  {/* Accept Order button */}
                  <button 
                    onClick={() => handleStatusUpdate(order._id, 'ACCEPT')}
                    className="cursor-pointer px-6 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 shadow-md flex items-center gap-2 transition"
                  >
                    <FaCheck /> Accept Order
                  </button>
                </>
              )}

              {order.orderStatus === 'PREPARING' && (
                 <button 
                    onClick={() => handleStatusUpdate(order._id, 'READY')}
                    className="cursor-pointer px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 shadow-md transition"
                 >
                    Mark Ready for Pickup
                 </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default OrderManager;