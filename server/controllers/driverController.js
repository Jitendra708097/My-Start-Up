const Order = require('../models/Order');
const User = require('../models/User');

//  Get Available Jobs (Confirmed by Shop, No Driver yet)
const getAvailableJobs = async (req, res) => {
  try {
    // In real app: Filter by Driver's Location ($near)
    const orders = await Order.find({
      orderStatus: 'CONFIRMED',
      driverId: null
    }).populate('shopId', 'name address location').populate('userId', 'name phone');

    res.json({ success: true, data: orders });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

//  Accept a Job
const acceptJob = async (req, res) => {
  try {
    console.log('Accept Job Request Body:', req.body);
    console.log('Authenticated User:', req.user);
    const { orderId } = req.body;
    const driverId = req.user._id;
    console.log(`Driver ${driverId} attempting to accept order ${orderId}`);

    // Double Check: Is order still available?
    const order = await Order.findOne({ _id: orderId, driverId: null });
    if (!order) return res.status(400).json({ message: "Job already taken" });

    order.driverId = driverId;
    order.orderStatus = 'OUT_FOR_DELIVERY';
    
    // Generate Delivery OTP now (if not done earlier)
    order.deliveryOTP = Math.floor(1000 + Math.random() * 9000).toString();
    
    await order.save();

    // SOCKET: Notify User
    req.io.to(`user_${order.userId}`).emit('order_status_update', { 
       orderId, 
       status: 'OUT_FOR_DELIVERY',
       otp: order.deliveryOTP // In real app, send via SMS, not socket for security
    });

    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

//  Verify OTP & Complete
const completeDelivery = async (req, res) => {
  try {
    const { orderId, otp } = req.body;
    const order = await Order.findById(orderId);

    if (order.deliveryOTP !== otp) return res.status(400).json({ message: "Wrong OTP" });

    order.orderStatus = 'DELIVERED';
    order.paymentStatus = 'PAID'; // Ensure it's marked paid
    await order.save();

    req.io.to(`user_${order.userId}`).emit('order_status_update', { 
       orderId, status: 'DELIVERED' 
    });

    res.json({ success: true, message: "Delivery Complete!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getAvailableJobs, acceptJob, completeDelivery };