const Order = require('../models/Order');
const Product = require('../models/Product');
const razorpay = require('../config/razorpay');
const crypto = require('crypto');
const Shop = require('../models/Shop');
// const Driver = require('../models/Driver');

// Create Order & Initiate Payment by Razorpay API 
// CRITICAL: Added stock management and atomic transactions
const createOrder = async (req, res) => {
  const session = await Order.startSession();
  session.startTransaction();

  try {
    const { shopId, items, deliveryLocation, specialInstructions } = req.body;

    if (!items || items.length === 0) {
      await session.abortTransaction();
      return res.status(400).json({ message: "Cart is empty" });
    }

    // Security: Recalculate Total from DB (Don't trust frontend)
    let totalAmount = 0;
    const finalItems = [];

    // Check and deduct stock for each item ATOMICALLY
    for (const item of items) {
      const product = await Product.findById(item.product).session(session);
      if (!product) {
        await session.abortTransaction();
        return res.status(404).json({ message: `Product not found: ${item.product}` });
      }

      // CRITICAL: Check stock availability
      if (product.stock < item.quantity) {
        await session.abortTransaction();
        return res.status(400).json({ 
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}, Requested: ${item.quantity}` 
        });
      }

      if (item.quantity > product.maxOrderQuantity) {
        await session.abortTransaction();
        return res.status(400).json({
          message: `Maximum order quantity for ${product.name} is ${product.maxOrderQuantity}`
        });
      }

      // ATOMICALLY deduct stock
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stock: -item.quantity } },
        { session, new: true }
      );

      totalAmount += product.price * item.quantity;
      finalItems.push({
        productId: product._id,
        name: product.name,
        description: product.description,
        price: product.price,
        quantity: item.quantity
      });
    }

    // Verify shop exists and is active
    const shop = await Shop.findById(shopId).session(session);
    if (!shop || shop.isSuspended) {
      await session.abortTransaction();
      return res.status(400).json({ message: "Shop not available" });
    }

    // Calculate fees
    const platformFee = Math.round(totalAmount * 0.1 * 100) / 100;  // 10%
    const deliveryFee = 50;  // ₹50
    const finalAmount = totalAmount + platformFee + deliveryFee;

    // Razorpay requires amount in Paise (multiply by 100)
    const options = {
      amount: Math.round(finalAmount * 100),
      currency: "INR",
      receipt: `ord_${Date.now()}`
    };

    const rzpOrder = await razorpay.orders.create(options);

    // Create Local DB Record
    const order = await Order.create([{
      userId: req.user._id,
      shopId,
      items: finalItems,
      subtotal: totalAmount,
      platformFee,
      deliveryFee,
      totalAmount: finalAmount,
      deliveryLocation,
      specialInstructions,
      paymentStatus: 'PENDING',
      orderStatus: 'CREATED',
      razorpayOrderId: rzpOrder.id,
      paymentAttempts: 0
    }], { session });

    await session.commitTransaction();
    session.endSession();

    res.json({ 
      success: true, 
      order: order[0], 
      rzpOrderId: rzpOrder.id, 
      keyId: process.env.RAZORPAY_KEY_ID,
      message: "Order created. Proceed to payment."
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error('createOrder error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
};

// show the entire orders for customer who place the order
// CRITICAL FIX: Check ownership to prevent IDOR
const getCustomerOrders = async (req, res) => {
  try {
    // Use authenticated user, not URL parameter (prevents IDOR)
    const userId = req.user._id;
    const orders = await Order.find({ userId }).populate('shopId', 'name').sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    console.error('Error fetching customer orders:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Verify Payment Signature and Update Order Status 
// CRITICAL: Added idempotency check to prevent double-charging
const verifyPayment = async (req, res) => {
  try {
    // console.log('Verifying payment with body:', req.body);
    const { orderId, rzpPaymentId, rzpSignature, rzpOrderId } = req.body;

    // CRITICAL: Check if payment already processed (idempotency)
    const existingOrder = await Order.findOne({
      _id: orderId,
      paymentStatus: 'PAID',
      razorpayPaymentId: rzpPaymentId
    });

    if (existingOrder) {
      return res.json({
        success: true,
        message: "Payment already verified",
        order: existingOrder
      });
    }

    // HMAC SHA256 Verification (trim to avoid accidental whitespace mismatches)
    const body = `${rzpOrderId}|${rzpPaymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', String(process.env.RAZORPAY_KEY_SECRET || ''))
      .update(body)
      .digest('hex');

    // console.log('Computed expectedSignature (first 16):', expectedSignature.slice(0,16));
    // console.log('Received rzpSignature (first 16):', String(rzpSignature).slice(0,16));

    if (expectedSignature.trim() === String(rzpSignature).trim()) {
      // Success: Update DB ATOMICALLY with idempotency key
      const order = await Order.findByIdAndUpdate(orderId, {
        paymentStatus: 'PAID',
        orderStatus: 'WAITING_FOR_VENDOR',
        razorpayPaymentId: rzpPaymentId,
        idempotencyKey: `${rzpPaymentId}_${rzpOrderId}`,
        $inc: { paymentAttempts: 1 }
      }, { new: true });
      // console.log('Payment verified and order updated:', order);
      
      // SOCKET: Alert the Shopkeeper (guard in case socket is unavailable)
      try {
        if (req.io && typeof req.io.to === 'function') {
          req.io.to(`shop_${order.shopId}`).emit('new_order', order);
        }
      } catch (sockErr) {
        console.error('Socket emit failed:', sockErr.message || sockErr);
      }

      return res.json({ 
        success: true, 
        orderId: order._id,
        message: "Payment verified successfully"
      });
    } else {
      console.warn('Signature mismatch: rejecting payment verification');
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid Signature' 
      });
    }
  } catch (error) {
    console.error('verifyPayment error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
};

// Get Orders for a Shop
const getShopOrders = async (req, res) => {
  const orders = await Order.find({ shopId: req.params.shopId }).sort({ createdAt: -1 });
  res.json({ success: true, data: orders });
};

// Get orders for the authenticated customer
const getMyOrders = async (req, res) => {
  try {
    const userId = req.user._id;
    const orders = await Order.find({ userId }).populate('shopId', 'name').sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    console.error('getMyOrders error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Track an order by id (returns status and basic details)
const trackOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    if (!orderId) return res.status(400).json({ message: 'orderId required' });

    const order = await Order.findById(orderId)
      .populate('shopId', 'name address')
      .populate('driverId', 'name');

    if (!order) return res.status(404).json({ message: 'Order not found' });

    // Authorization: allow owner, shop owner, or assigned driver
    const requester = req.user;
    const isOwner = String(order.userId) === String(requester._id);
    const isDriver = order.driverId && String(order.driverId._id) === String(requester._id);
    let isShopOwner = false;
    if (requester.role === 'shopkeeper') {
      const shop = await Shop.findOne({ ownerId: requester._id }).select('_id');
      if (shop && String(shop._id) === String(order.shopId._id)) isShopOwner = true;
    }

    if (!isOwner && !isDriver && !isShopOwner) {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    res.json({ success: true, data: { status: order.orderStatus, paymentStatus: order.paymentStatus, driver: order.driverId, shop: order.shopId, deliveryLocation: order.deliveryLocation, createdAt: order.createdAt } });
  } catch (error) {
    console.error('trackOrder error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get orders for the shop owned by the authenticated user
const getOrdersForMyShop = async (req, res) => {
  try {
    // console.log('getOrdersForMyShop invoked for user:', req.user._id);
    const userId = req.user._id;
    const shop = await Shop.find({ _id: '692938a405d76660ef5add08' });
    if (!shop) return res.status(404).json({ message: 'Shop not found for this user' });

    const orders = await Order.find({ shopId: '692938a405d76660ef5add08' }).sort({ createdAt: -1 });
    res.json({ success: true, data: orders, shopId: shop._id });
  } catch (err) {
    console.error('getOrdersForMyShop error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Vendor action: Accept or Reject order (called by shop dashboard)
const vendorAction = async (req, res) => {
  try {
    const { orderId, action } = req.body; // action = 'ACCEPT' | 'REJECT'
    if (!orderId || !action) return res.status(400).json({ message: 'orderId and action required' });

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (action === 'ACCEPT') {
      order.orderStatus = 'CONFIRMED';
      await order.save();

      // Notify drivers (simple broadcast — in prod you'd target drivers nearby)
      try { req.io && req.io.emit('new_order', order); } catch (e) { console.error('emit failed', e); }

      // Notify user that shop accepted
      try { req.io && req.io.to(`user_${order.userId}`).emit('order_status_update', { orderId: order._id, status: 'CONFIRMED' }); } catch(e){}

      return res.json({ success: true, order });
    }

    if (action === 'REJECT') {
      order.orderStatus = 'CANCELLED';
      order.paymentStatus = 'FAILED';
      await order.save();

      try { req.io && req.io.to(`user_${order.userId}`).emit('order_status_update', { orderId: order._id, status: 'CANCELLED' }); } catch(e){}

      return res.json({ success: true, order });
    }

    return res.status(400).json({ message: 'Invalid action' });
  } catch (error) {
    console.error('vendorAction error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Driver: Fetch available jobs
const fetchJobs = async (req, res) => {
  try {
    // const driverId = req.driver._id;
    // console.log("Fetch job invoked.");
    const jobs = await Order.find()
      .populate('shopId', 'name')
      .sort({ createdAt: -1 });
    // console.log("Fetched jobs: ", jobs);

    res.json({ success: true, data: jobs });
  } catch (error) {
    console.error('fetchJobs error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Driver: Accept a job
const acceptJob = async (req, res) => {
  try {
    const { orderId } = req.body;
    const driverId = req.user._id;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    order.driverId = driverId;
    order.orderStatus = 'OUT_FOR_DELIVERY';
    await order.save();

    // Notify the user about the driver assignment
    try { req.io && req.io.to(`user_${order.userId}`).emit('order_status_update', { orderId: order._id, status: 'ACCEPTED' }); } catch(e){}

    res.json({ success: true, order });
  } catch (error) {
    console.error('acceptJob error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Driver: Complete the job
const completeJob = async (req, res) => {
  try {
    const { orderId, otp } = req.body;
    const driverId = req.driver._id;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    // TODO: Verify OTP if implemented

    order.orderStatus = 'COMPLETED';
    await order.save();

    // Notify the user about the order completion
    try { req.io && req.io.to(`user_${order.userId}`).emit('order_status_update', { orderId: order._id, status: 'COMPLETED' }); } catch(e){}

    res.json({ success: true, order });
  } catch (error) {
    console.error('completeJob error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Analytics Summary for a Shop
const analyticsSummary = async (req, res) => {
  try {
    // const userId = req.user._id;
    // const shop = await Shop.findOne({ ownerId: userId });
    // if (!shop) return res.status(404).json({ message: 'Shop not found' });
    // const shopId = shop._id;
    const { shopId } = req.params;

    const orders = await Order.find({ shopId, paymentStatus: 'PAID' });

    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
    const totalOrders = orders.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    res.json({
      success: true,
      totalRevenue,
      totalOrders,
      avgOrderValue
    });
  } catch (error) {
    console.error('analyticsSummary error:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = { createOrder, analyticsSummary, getOrdersForMyShop, verifyPayment, getShopOrders, getCustomerOrders, getMyOrders, trackOrder, vendorAction, fetchJobs, acceptJob, completeJob };