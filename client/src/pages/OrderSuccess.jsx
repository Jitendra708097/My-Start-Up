import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import io from 'socket.io-client';
import { FaCheckCircle, FaSpinner, FaMotorcycle, FaStore } from 'react-icons/fa';

const socket = io('http://localhost:5000'); // Connect to Backend

const OrderSuccess = () => {
  const { id } = useParams(); // Order ID
  const [status, setStatus] = useState('WAITING_FOR_VENDOR');

  useEffect(() => {
    // Join User Room (Backend logic needed, or just listen globally for now)
    // For MVP, we assume user is already connected.
    // Ideally: socket.emit('join_order', id);

    socket.on('order_status_update', (data) => {
       if (data.orderId === id) {
         setStatus(data.status);
       }
    });

    return () => socket.off('order_status_update');
  }, [id]);

  // Visual Steps
  const steps = [
    { key: 'WAITING_FOR_VENDOR', label: 'Waiting for Shop', icon: <FaStore /> },
    { key: 'CONFIRMED', label: 'Order Confirmed', icon: <FaCheckCircle /> },
    { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', icon: <FaMotorcycle /> },
    { key: 'DELIVERED', label: 'Delivered', icon: <FaCheckCircle /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-lg text-center">
         
         <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Order Placed!</h1>
            <p className="text-gray-500 text-sm">Order ID: #{id.slice(-6)}</p>
         </div>

         <div className="space-y-6">
            {steps.map((step, index) => {
               const isActive = step.key === status;
               // Basic logic to show past steps as completed would go here
               return (
                  <div key={step.key} className={`flex items-center gap-4 ${isActive ? 'text-primary' : 'text-gray-400'}`}>
                     <div className={`text-2xl ${isActive ? 'animate-bounce' : ''}`}>
                        {step.icon}
                     </div>
                     <div className="font-bold">{step.label}</div>
                     {isActive && <div className="ml-auto text-xs font-bold bg-orange-100 px-2 py-1 rounded">CURRENT</div>}
                  </div>
               )
            })}
         </div>

         <div className="mt-8 pt-6 border-t">
            <p className="text-sm text-gray-400">Do not close this page to track live updates.</p>
         </div>
      </div>
    </div>
  );
};

export default OrderSuccess;