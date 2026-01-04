import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { FaMotorcycle, FaMapMarkedAlt, FaCheckCircle, FaPhone } from 'react-icons/fa';
import axiosClient from '../api/axios';
import { io } from 'socket.io-client';

const DriverDashboard = () => {
  const [activeTab, setActiveTab] = useState('board'); // 'board' or 'active'
  const [jobs, setJobs] = useState([]);
  const [currentJob, setCurrentJob] = useState(null); // The order currently being delivered
  const [otp, setOtp] = useState('');

  // Poll for jobs every 5 seconds (Simple implementation)
  useEffect(() => {
    if (!currentJob) {
      const interval = setInterval(fetchJobs, 5000);
      fetchJobs();
      return () => clearInterval(interval);
    }
  }, [currentJob]);

  // Socket for real-time job notifications
  useEffect(() => {
    const socket = io('http://localhost:5000');
    socket.emit('join_drivers');

    socket.on('new_order', (order) => {
      toast.success('New delivery job available');
      // Refresh job list
      fetchJobs();
    });

    socket.on('order_status_update', (data) => {
      // If current job updated, refresh it
      if (currentJob && data.orderId === currentJob._id) {
        fetchJobs();
      }
    });

    return () => socket.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentJob]);

  // Fetch Jobs Function
  const fetchJobs = async () => {
    try {
      const { data } = await axiosClient.get('/orders/driver/jobs');
      setJobs(data.data);
    } catch (err) { console.error(err); }
  };

  // Accept Job Handler
  const handleAccept = async (orderId) => {
    try {
      const { data } = await axiosClient.post('/orders/driver/accept', { orderId });
      setCurrentJob(data.order);
      setActiveTab('active');
      toast.success("Job Accepted! Go to Shop.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to accept");
      fetchJobs(); // Refresh list
    }
  };

  // Complete Delivery Handler
  const handleComplete = async () => {
    try {
      await axiosClient.post('/orders/driver/complete', { orderId: currentJob._id, otp });
      toast.success("Delivery Verified! Great Job.");
      setCurrentJob(null);
      setOtp('');
      setActiveTab('board');
      fetchJobs();
    } catch (err) {
      toast.error("Incorrect OTP");
    }
  };

  const openMap = (coords) => {
    // Open Google Maps Navigation
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${coords[1]},${coords[0]}`);
  };

  return (
    <div className="min-h-screen bg-gray-700 text-white p-4 pb-20">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold flex items-center gap-2">
           <FaMotorcycle className="text-primary" /> Driver Console
        </h1>
        <div className="text-xs bg-green-600 px-2 py-1 rounded font-bold">ONLINE</div>
      </div>

      {/* --- ACTIVE DELIVERY MODE --- */}
      {currentJob ? (
        <div className="bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-700">
           <h2 className="text-primary font-bold text-lg mb-4">Current Delivery</h2>
           
           {/* Step 1: Pickup */}
           <div className="mb-6 border-l-2 border-gray-600 pl-4">
              <p className="text-gray-400 text-xs uppercase">Pickup From</p>
              <h3 className="font-bold text-lg">{currentJob.shopId?.name || "Loading..."}</h3>
              <p className="text-sm text-gray-400">{currentJob.shopId?.address}</p>
              <button 
                onClick={() => openMap(currentJob.shopId.location.coordinates)}
                className="cursor-pointer mt-2 text-sm text-blue-400 flex items-center gap-1"
              >
                <FaMapMarkedAlt /> Navigate to Shop
              </button>
           </div>

           {/* Step 2: Drop */}
           <div className="mb-6 border-l-2 border-primary pl-4">
              <p className="text-gray-400 text-xs uppercase">Deliver To</p>
              <h3 className="font-bold text-lg">Customer (ID: {currentJob.userId.slice(-4)})</h3>
              <p className="text-sm text-gray-400">{currentJob.deliveryLocation?.address || "View Map"}</p>
              <div className="flex gap-4 mt-2">
                 <button className="cursor-pointer text-sm text-blue-400 flex items-center gap-1">
                    <FaMapMarkedAlt /> Navigate
                 </button>
                 <button className="cursor-pointer text-sm text-green-400 flex items-center gap-1">
                    <FaPhone /> Call
                 </button>
              </div>
           </div>

           {/* Step 3: Verify */}
           <div className="bg-gray-900 p-4 rounded-xl">
              <label className="text-xs text-gray-500 block mb-2">Ask Customer for OTP</label>
              <div className="flex gap-2">
                 <input 
                   type="text" 
                   maxLength="4"
                   className="bg-gray-800 border border-gray-600 text-white text-center text-xl tracking-widest rounded-lg w-full p-2"
                   placeholder="0000"
                   value={otp}
                   onChange={(e) => setOtp(e.target.value)}
                 />
                 <button 
                   onClick={handleComplete}
                   className="cursor-pointer bg-primary text-white font-bold px-6 rounded-lg"
                 >
                   Verify
                 </button>
              </div>
           </div>
        </div>
      ) : (
        /* --- JOB BOARD MODE --- */
        <div className="space-y-4">
           <h2 className="font-bold text-gray-400">Available Jobs ({jobs.length})</h2>
           
           {jobs.length === 0 && (
              <div className="text-center py-10 text-gray-600">Waiting for orders...</div>
           )}

           {jobs.map(job => (
              <div key={job._id} className="bg-white text-gray-900 p-4 rounded-xl shadow-sm">
                 <div className="flex justify-between items-start mb-2">
                    <div>
                       <h3 className="font-bold text-lg">{job.shopId?.name}</h3>
                       <p className="text-xs text-gray-500">{job.shopId?.address}</p>
                    </div>
                    <div className="text-right">
                       <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-1 rounded">
                          ₹40 Earn
                       </span>
                    </div>
                 </div>
                 
                 <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                    <FaMapMarkedAlt /> 
                    <span>Total Distance: 2.5 km</span>
                 </div>

                 <button 
                   onClick={() => handleAccept(job._id)}
                   className="cursor-pointer w-full bg-black text-white py-3 rounded-lg font-bold hover:bg-gray-800 transition"
                 >
                    Accept Job
                 </button>
              </div>
           ))}
        </div>
      )}
    </div>
  );
};

export default DriverDashboard;