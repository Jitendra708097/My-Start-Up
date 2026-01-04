const User = require('../models/User');
const Order = require('../models/Order');
const Shop = require('../models/Shop');

// Get overall metrics (total users, total orders, total revenue)
const getOverallMetrics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'customer' });
    const totalOrders = await Order.countDocuments();
    const totalRevenue = await Order.aggregate([
      { $match: { paymentStatus: 'PAID' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalOrders,
        totalRevenue: totalRevenue[0]?.total || 0,
        uniqueVisits: totalUsers // Simplified: unique users = visits
      }
    });
  } catch (error) {
    console.error('getOverallMetrics error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get metrics with date range filter
const getMetricsWithDateFilter = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let dateFilter = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        dateFilter.createdAt.$lte = end;
      }
    }

    // Count new users in date range
    const newUsers = await User.countDocuments({
      role: 'customer',
      createdAt: dateFilter.createdAt || {}
    });

    // Orders in date range
    const orders = await Order.find(dateFilter).select('totalAmount paymentStatus createdAt');
    const ordersCount = orders.length;
    const revenue = orders
      .filter(o => o.paymentStatus === 'PAID')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    res.json({
      success: true,
      data: {
        newUsers,
        ordersCount,
        revenue,
        period: { startDate, endDate }
      }
    });
  } catch (error) {
    console.error('getMetricsWithDateFilter error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get shop-wise metrics
const getShopWiseMetrics = async (req, res) => {
  try {
    const { shopId, startDate, endDate } = req.query;

    let dateFilter = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        dateFilter.createdAt.$lte = end;
      }
    }

    let shopFilter = {};
    if (shopId) shopFilter.shopId = shopId;

    // Fetch all shops and their metrics
    const shops = await Shop.find().select('_id name');
    const metricsPromises = shops.map(async (shop) => {
      const orders = await Order.find({
        shopId: shop._id,
        ...shopFilter,
        ...dateFilter
      });

      const revenue = orders
        .filter(o => o.paymentStatus === 'PAID')
        .reduce((sum, o) => sum + o.totalAmount, 0);

      return {
        shopId: shop._id,
        shopName: shop.name,
        ordersCount: orders.length,
        revenue,
        paidOrders: orders.filter(o => o.paymentStatus === 'PAID').length,
        pendingOrders: orders.filter(o => o.paymentStatus === 'PENDING').length
      };
    });

    const shopMetrics = await Promise.all(metricsPromises);

    res.json({
      success: true,
      data: shopMetrics.filter(m => m.ordersCount > 0 || m.revenue > 0)
    });
  } catch (error) {
    console.error('getShopWiseMetrics error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get daily revenue/orders (last 7/30 days)
const getDailyMetrics = async (req, res) => {
  try {
    const { days = 7 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    // Aggregate by day
    const dailyMetrics = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          ordersCount: { $sum: 1 },
          revenue: {
            $sum: {
              $cond: [{ $eq: ['$paymentStatus', 'PAID'] }, '$totalAmount', 0]
            }
          },
          totalAmount: { $sum: '$totalAmount' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data: dailyMetrics,
      period: { days, startDate }
    });
  } catch (error) {
    console.error('getDailyMetrics error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get order status breakdown
const getOrderStatusBreakdown = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let dateFilter = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        dateFilter.createdAt.$lte = end;
      }
    }

    const statuses = await Order.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: '$orderStatus',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      data: statuses
    });
  } catch (error) {
    console.error('getOrderStatusBreakdown error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get top shops by revenue
const getTopShops = async (req, res) => {
  try {
    const { limit = 5, startDate, endDate } = req.query;

    let dateFilter = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        dateFilter.createdAt.$lte = end;
      }
    }

    const topShops = await Order.aggregate([
      { $match: { ...dateFilter, paymentStatus: 'PAID' } },
      {
        $group: {
          _id: '$shopId',
          revenue: { $sum: '$totalAmount' },
          ordersCount: { $sum: 1 }
        }
      },
      { $sort: { revenue: -1 } },
      { $limit: parseInt(limit) },
      {
        $lookup: {
          from: 'shops',
          localField: '_id',
          foreignField: '_id',
          as: 'shopDetails'
        }
      },
      { $unwind: '$shopDetails' },
      {
        $project: {
          shopId: '$_id',
          shopName: '$shopDetails.name',
          revenue: 1,
          ordersCount: 1,
          _id: 0
        }
      }
    ]);

    res.json({
      success: true,
      data: topShops
    });
  } catch (error) {
    console.error('getTopShops error:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getOverallMetrics,
  getMetricsWithDateFilter,
  getShopWiseMetrics,
  getDailyMetrics,
  getOrderStatusBreakdown,
  getTopShops
};
