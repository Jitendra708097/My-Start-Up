import { useEffect, useState } from 'react';
import axiosClient from '../../api/axios';
import toast from 'react-hot-toast';
import { FaUsers, FaEnvelope, FaShoppingCart, FaDollarSign, FaChartLine, FaCalendar, FaStore, FaArrowLeft, FaEdit, FaTrash, FaPlus, FaCopy } from 'react-icons/fa';
import { useNavigate } from 'react-router';
import ProductManagement from '../../components/products/ProductManagement';
import Contacts from '../../components/admin/Contacts';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('analytics');
  const [metrics, setMetrics] = useState(null);
  const [dailyData, setDailyData] = useState([]);
  const [topShops, setTopShops] = useState([]);
  const [orderStatus, setOrderStatus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedShopId, setSelectedShopId] = useState('');

  // Filter states
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedShop, setSelectedShop] = useState('');
  const [days, setDays] = useState(7);
  const [shops, setShops] = useState([]);

  // Shop management states
  const [showAddShopForm, setShowAddShopForm] = useState(false);
  const [showEditShopForm, setShowEditShopForm] = useState(false);
  const [editingShop, setEditingShop] = useState(null);
  const [showAddMenuForm, setShowAddMenuForm] = useState(false);
  const [showEditMenuForm, setShowEditMenuForm] = useState(false);
  const [editingMenuItem, setEditingMenuItem] = useState(null);
  const [selectedShopForMenu, setSelectedShopForMenu] = useState(null);
  const [shopMenuItems, setShopMenuItems] = useState([]);

  // Staff management states
  const [showAddStaffForm, setShowAddStaffForm] = useState(false);
  const [staff, setStaff] = useState([]);
  const [staffFormData, setStaffFormData] = useState({
    name: '',
    password: '',
    role: 'shopkeeper',
    shopId: ''
  });
  const [generatedStaffId, setGeneratedStaffId] = useState(null);
  const [shopFormData, setShopFormData] = useState({
    name: '',
    phone: '',
    address: '',
    lat: '',
    lng: '',
    tags: '',
    image: ''
  });
  const [menuFormData, setMenuFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    image: ''
  });

  useEffect(() => {
    fetchAllMetrics();
    fetchShops();
  }, []);

  const fetchAllMetrics = async (start = null, end = null, shop = null) => {
    try {
      setLoading(true);

      // Build query strings
      const dateQuery = new URLSearchParams();
      if (start) dateQuery.append('startDate', start);
      if (end) dateQuery.append('endDate', end);

      // Fetch overall metrics
      const [overallRes, dailyRes, topShopsRes, statusRes] = await Promise.all([
        axiosClient.get(`/admin/analytics/overall`),
        axiosClient.get(`/admin/analytics/daily?days=${days}`),
        axiosClient.get(`/admin/analytics/top-shops?limit=5&${dateQuery.toString()}`),
        axiosClient.get(`/admin/analytics/order-status?${dateQuery.toString()}`)
      ]);

      setMetrics(overallRes.data.data);
      setDailyData(dailyRes.data.data || []);
      setTopShops(topShopsRes.data.data || []);
      setOrderStatus(statusRes.data.data || []);
    } catch (err) {
      console.error('Failed to fetch metrics', err);
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };


  const fetchShops = async () => {
    try {
      const res = await axiosClient.get('/shops/all/shops');
      setShops(res.data.shops || []);
    } catch (err) {
      console.error('Failed to fetch shops', err);
      setShops([]);
    }
  };
  const handleAddShop = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post('/shops/create', {
        ...shopFormData,
        lat: parseFloat(shopFormData.lat),
        lng: parseFloat(shopFormData.lng)
      });
      toast.success('Shop added successfully');
      setShopFormData({
        name: '',
        phone: '',
        address: '',
        lat: '',
        lng: '',
        tags: '',
        image: ''
      });
      setShowAddShopForm(false);
      fetchShops();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to add shop');
    }
  };

  const handleAddMenuItem = async (e) => {
    e.preventDefault();
    if (!selectedShopForMenu) {
      toast.error('Select a shop first');
      return;
    }
    try {
      await axiosClient.post(`/products`, {
        shopId: selectedShopForMenu._id,
        ...menuFormData,
        price: parseFloat(menuFormData.price)
      });
      toast.success('Menu item added successfully');
      setMenuFormData({
        name: '',
        description: '',
        price: '',
        category: '',
        image: ''
      });
      setShowAddMenuForm(false);
      fetchShops();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to add menu item');
    }
  };

  const handleDeleteShop = async (shopId) => {
    if (!window.confirm('Are you sure you want to delete this shop?')) return;
    try {
      await axiosClient.delete(`/shops/${shopId}`);
      toast.success('Shop deleted successfully');
      fetchShops();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete shop');
    }
  };

  const handleUpdateShop = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.put(`/shops/${editingShop._id}`, {
        name: shopFormData.name,
        phone: shopFormData.phone,
        address: shopFormData.address,
        lat: parseFloat(shopFormData.lat),
        lng: parseFloat(shopFormData.lng),
        tags: shopFormData.tags,
        image: shopFormData.image
      });
      toast.success('Shop updated successfully');
      setShopFormData({
        name: '',
        phone: '',
        address: '',
        lat: '',
        lng: '',
        tags: '',
        image: ''
      });
      setShowEditShopForm(false);
      setEditingShop(null);
      fetchShops();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update shop');
    }
  };

  const startEditShop = (shop) => {
    setEditingShop(shop);
    setShopFormData({
      name: shop.name,
      phone: shop.phone,
      address: shop.address,
      lat: shop.location?.coordinates[1] || '',
      lng: shop.location?.coordinates[0] || '',
      tags: shop.tags || '',
      image: shop.image || ''
    });
    setShowEditShopForm(true);
  };

  const fetchAllStaff = async () => {
    try {
      const res = await axiosClient.get('/admin/staff');
      setStaff(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch staff', err);
      toast.error('Failed to load staff');
    }
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    try {
      const res = await axiosClient.post('/admin/staff/create', {
        ...staffFormData,
        shopId: staffFormData.shopId || undefined
      });
      toast.success('Staff created successfully');
      setGeneratedStaffId(res.data.data.staffId);
      setStaffFormData({
        name: '',
        password: '',
        role: 'shopkeeper',
        shopId: ''
      });
      setTimeout(() => {
        setShowAddStaffForm(false);
        setGeneratedStaffId(null);
      }, 3000);
      fetchAllStaff();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to create staff');
    }
  };

  const handleCopyStaffId = (staffId) => {
    navigator.clipboard.writeText(staffId);
    toast.success('Staff ID copied to clipboard');
  };

  const handleDeleteStaff = async (staffId) => {
    if (!window.confirm('Are you sure you want to delete this staff member?')) return;
    try {
      await axiosClient.delete(`/admin/staff/${staffId}`);
      toast.success('Staff deleted successfully');
      fetchAllStaff();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete staff');
    }
  };

  const handleDeleteMenuItem = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this menu item?')) return;
    try {
      await axiosClient.delete(`/products/${productId}`);
      toast.success('Menu item deleted successfully');
      fetchShops();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete menu item');
    }
  };

  const handleUpdateMenuItem = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.put(`/products/${editingMenuItem._id}`, {
        name: menuFormData.name,
        price: parseFloat(menuFormData.price),
        category: menuFormData.category,
        description: menuFormData.description,
        image: menuFormData.image
      });
      toast.success('Menu item updated successfully');
      setMenuFormData({
        name: '',
        price: '',
        category: '',
        description: '',
        image: ''
      });
      setShowEditMenuForm(false);
      setEditingMenuItem(null);
      fetchShops();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update menu item');
    }
  };

  const startEditMenuItem = (item) => {
    setEditingMenuItem(item);
    setMenuFormData({
      name: item.name,
      price: item.price,
      category: item.category,
      description: item.description,
      image: item.image || ''
    });
    setShowEditMenuForm(true);
  };

  const handleFilterApply = () => {
    fetchAllMetrics(startDate, endDate, selectedShop);
  };

  const resetFilters = () => {
    setStartDate('');
    setEndDate('');
    setSelectedShop('');
    setDays(7);
    fetchAllMetrics();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600 font-medium">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 pb-20">
      {/* Header */}
      <div className="bg-white border-b shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => navigate(-1)}
              className="cursor-pointer flex items-center gap-2 text-gray-600 hover:text-primary transition font-medium"
            >
              <FaArrowLeft /> Back
            </button>
            <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
            <div className="w-12"></div>
          </div>
          {/* Tabs */}
          <div className="flex gap-2 border-t pt-3 overflow-x-auto">

          {/* Analytics button  */}
            <button
              onClick={() => setActiveTab('analytics')}
              className={`cursor-pointer px-4 py-2 font-medium transition whitespace-nowrap ${
                activeTab === 'analytics'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-gray-600 hover:text-primary'
              }`}
            >
              Analytics
            </button>

            {/* Staff button  */}
            <button
              onClick={() => { setActiveTab('staff'); fetchAllStaff(); }}
              className={`cursor-pointer px-4 py-2 font-medium transition flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'staff'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-gray-600 hover:text-primary'
              }`}
            >
              <FaUsers /> Staff
            </button>

            {/* Shops & Menu button  */}
            <button
              onClick={() => setActiveTab('shops')}
              className={`cursor-pointer px-4 py-2 font-medium transition flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'shops'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-gray-600 hover:text-primary'
              }`}
            >
              <FaStore /> Shops & Menu
            </button>

            {/* Contacts button */}
            <button
              onClick={() => setActiveTab('contacts')}
              className={`cursor-pointer px-4 py-2 font-medium transition flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'contacts'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-gray-600 hover:text-primary'
              }`}>
              <FaUsers /> Contacts
            </button>

            {/* Product Management button */}
            <button
              onClick={() => setActiveTab('products')}
              className={`cursor-pointer px-4 py-2 font-medium transition flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'productManagement'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-gray-600 hover:text-primary'
              }`}>
              <FaEdit /> Product Management
            </button>

          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'analytics' && (
          <>
        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <FaCalendar /> Filters
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">Shop</label>
              <select
                value={selectedShop}
                onChange={(e) => setSelectedShop(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">All Shops</option>
                {shops.map((shop) => (
                  <option key={shop._id} value={shop._id}>
                    {shop.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">Days</label>
              <select
                value={days}
                onChange={(e) => setDays(parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value={7}>Last 7 days</option>
                <option value={14}>Last 14 days</option>
                <option value={30}>Last 30 days</option>
                <option value={90}>Last 90 days</option>
              </select>
            </div>

            <div className="flex items-end gap-2">
              <button
                onClick={handleFilterApply}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition cursor-pointer"
              >
                Apply
              </button>
              <button
                onClick={resetFilters}
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-400 transition cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Users */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-gray-600 font-medium text-sm">Total Users</h3>
              <FaUsers className="text-blue-500 text-2xl" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{metrics?.totalUsers || 0}</p>
            <p className="text-xs text-gray-500 mt-2">Active customers</p>
          </div>

          {/* Orders */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-gray-600 font-medium text-sm">Total Orders</h3>
              <FaShoppingCart className="text-green-500 text-2xl" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{metrics?.totalOrders || 0}</p>
            <p className="text-xs text-gray-500 mt-2">All orders placed</p>
          </div>

          {/* Revenue */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-orange-500">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-gray-600 font-medium text-sm">Total Revenue</h3>
              <FaDollarSign className="text-orange-500 text-2xl" />
            </div>
            <p className="text-3xl font-bold text-gray-900">₹{(metrics?.totalRevenue || 0).toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-2">From paid orders</p>
          </div>

          {/* Conversion */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-gray-600 font-medium text-sm">Conversion</h3>
              <FaChartLine className="text-purple-500 text-2xl" />
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {metrics?.totalUsers ? ((metrics.totalOrders / (metrics.totalUsers * 2)) * 100).toFixed(1) : 0}%
            </p>
            <p className="text-xs text-gray-500 mt-2">Orders per user</p>
          </div>
        </div>

        {/* Daily Metrics Chart */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Daily Orders & Revenue (Last {days} days)</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left font-semibold text-gray-700">Date</th>
                  <th className="px-4 py-2 text-right font-semibold text-gray-700">Orders</th>
                  <th className="px-4 py-2 text-right font-semibold text-gray-700">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {dailyData.length > 0 ? (
                  dailyData.map((day) => (
                    <tr key={day._id} className="hover:bg-gray-50 transition">
                      <td className="px-4 py-3 text-gray-800 font-medium">{day._id}</td>
                      <td className="px-4 py-3 text-right">
                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                          {day.ordersCount}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-gray-800">₹{day.revenue?.toLocaleString() || 0}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="px-4 py-4 text-center text-gray-500">
                      No data available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Top Shops */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <FaStore /> Top Shops by Revenue
            </h2>
            <div className="space-y-3">
              {topShops.length > 0 ? (
                topShops.map((shop, idx) => (
                  <div key={shop.shopId} className="p-3 bg-gray-50 rounded-lg flex items-center justify-between hover:bg-gray-100 transition">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-bold text-sm">
                        {idx + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{shop.shopName}</p>
                        <p className="text-xs text-gray-500">{shop.ordersCount} orders</p>
                      </div>
                    </div>
                    <p className="font-bold text-gray-900">₹{shop.revenue?.toLocaleString() || 0}</p>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">No shop data available</p>
              )}
            </div>
          </div>

          {/* Order Status Breakdown */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Order Status Breakdown</h2>
            <div className="space-y-3">
              {orderStatus.length > 0 ? (
                orderStatus.map((status) => {
                  const total = orderStatus.reduce((sum, s) => sum + s.count, 0);
                  const percentage = ((status.count / total) * 100).toFixed(1);
                  const colors = {
                    CREATED: 'bg-blue-100 text-blue-700',
                    WAITING_FOR_VENDOR: 'bg-yellow-100 text-yellow-700',
                    CONFIRMED: 'bg-purple-100 text-purple-700',
                    OUT_FOR_DELIVERY: 'bg-orange-100 text-orange-700',
                    DELIVERED: 'bg-green-100 text-green-700',
                    CANCELLED: 'bg-red-100 text-red-700'
                  };

                  return (
                    <div key={status._id} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${colors[status._id] || 'bg-gray-100 text-gray-700'}`}>
                          {status._id?.replace(/_/g, ' ') || 'Unknown'}
                        </span>
                        <p className="font-bold text-gray-900">{status.count} ({percentage}%)</p>
                      </div>
                      <div className="w-full bg-gray-300 rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-gray-500 text-center py-4">No order data available</p>
              )}
            </div>
          </div>
        </div>
          </>
        )}

        {activeTab === 'shops' && (
          <>
            {/* Add Shop Button */}
            <div className="mb-8">
              <button
                onClick={() => setShowAddShopForm(!showAddShopForm)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition cursor-pointer"
              >
                <FaPlus /> Add New Shop
              </button>
            </div>

            {/* Add Shop Form */}
            {showAddShopForm && (
              <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
                <h2 className="text-lg font-bold text-gray-800 mb-4">Add New Shop</h2>
                <form onSubmit={handleAddShop} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Shop Name"
                    value={shopFormData.name}
                    onChange={(e) => setShopFormData({ ...shopFormData, name: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                  <input
                    type="tel"
                    placeholder="Phone"
                    value={shopFormData.phone}
                    onChange={(e) => setShopFormData({ ...shopFormData, phone: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                  <textarea
                    placeholder="Address"
                    value={shopFormData.address}
                    onChange={(e) => setShopFormData({ ...shopFormData, address: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary sm:col-span-2"
                    required
                  />
                  <input
                    type="number"
                    step="0.0001"
                    placeholder="Latitude"
                    value={shopFormData.lat}
                    onChange={(e) => setShopFormData({ ...shopFormData, lat: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                  <input
                    type="number"
                    step="0.0001"
                    placeholder="Longitude"
                    value={shopFormData.lng}
                    onChange={(e) => setShopFormData({ ...shopFormData, lng: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Tags (comma separated)"
                    value={shopFormData.tags}
                    onChange={(e) => setShopFormData({ ...shopFormData, tags: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary sm:col-span-2"
                  />
                  <input
                    type="url"
                    placeholder="Image URL"
                    value={shopFormData.image}
                    onChange={(e) => setShopFormData({ ...shopFormData, image: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary sm:col-span-2"
                    required
                  />
                  <button
                    type="submit"
                    className="col-span-1 sm:col-span-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition cursor-pointer"
                  >
                    Create Shop
                  </button>
                </form>
              </div>
            )}

            {/* Edit Shop Form */}
            {showEditShopForm && editingShop && (
              <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
                <h2 className="text-lg font-bold text-gray-800 mb-4">Edit Shop: {editingShop.name}</h2>
                <form onSubmit={handleUpdateShop} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Shop Name"
                    value={shopFormData.name}
                    onChange={(e) => setShopFormData({ ...shopFormData, name: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                  <input
                    type="tel"
                    placeholder="Phone"
                    value={shopFormData.phone}
                    onChange={(e) => setShopFormData({ ...shopFormData, phone: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                  <textarea
                    placeholder="Address"
                    value={shopFormData.address}
                    onChange={(e) => setShopFormData({ ...shopFormData, address: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary sm:col-span-2"
                    required
                  />
                  <input
                    type="number"
                    step="0.0001"
                    placeholder="Latitude"
                    value={shopFormData.lat}
                    onChange={(e) => setShopFormData({ ...shopFormData, lat: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                  <input
                    type="number"
                    step="0.0001"
                    placeholder="Longitude"
                    value={shopFormData.lng}
                    onChange={(e) => setShopFormData({ ...shopFormData, lng: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Tags (comma separated)"
                    value={shopFormData.tags}
                    onChange={(e) => setShopFormData({ ...shopFormData, tags: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary sm:col-span-2"
                  />
                  
                  {/* Image from local storage */}
                  <input
                    type='file'
                    accept='image/*'
                    onChange={(e) => {
                      const file = e.target.files[0];
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setShopFormData({ ...shopFormData, image: reader.result });
                      };
                      if (file) {
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary sm:col-span-2"
                  />

                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition cursor-pointer"
                  >
                    Update Shop
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditShopForm(false);
                      setEditingShop(null);
                    }}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-400 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                </form>
              </div>
            )}

            {/* Shops List */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="p-6 border-b">
                <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  <FaStore /> All Shops
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">Shop Name</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">Address</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">Phone</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">Tags</th>
                      <th className="px-4 py-3 text-center font-semibold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {shops.length > 0 ? (
                      shops.map((shop) => (
                        <tr key={shop._id} className="hover:bg-gray-50 transition">
                          <td className="px-4 py-3 font-medium text-gray-900">{shop.name}</td>
                          <td className="px-4 py-3 text-gray-600 text-xs">{shop.address}</td>
                          <td className="px-4 py-3 text-gray-600">{shop.phone || '-'}</td>
                          <td className="px-4 py-3 text-gray-600 text-xs">{shop.tags || '-'}</td>
                          <td className="px-4 py-3 text-center flex items-center justify-center gap-2">

                            {/* Edit Shop Button  */}
                            <button
                              onClick={() => startEditShop(shop)}
                              className="flex items-center gap-1 px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 transition cursor-pointer"
                              title="Edit Shop"
                            >
                              <FaEdit className="text-xs" /> Edit
                            </button>

                            {/* Add Menu Item Button  */}
                            <button
                              onClick={() => {
                                setSelectedShopForMenu(shop);
                                setShowAddMenuForm(true);
                              }}
                              className="flex items-center gap-1 px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 transition cursor-pointer"
                              title="Add Menu Item"
                            >
                              <FaPlus className="text-xs" /> Menu
                            </button>

                            {/* Delete Shop Button  */}
                            <button
                              onClick={() => handleDeleteShop(shop._id)}
                              className="flex items-center gap-1 px-3 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 transition cursor-pointer"
                              title="Delete Shop"
                            >
                              <FaTrash className="text-xs" />
                            </button>

                            {/* Update Menu Item */}
                            <button
                              onClick={() => {
                                setEditingMenuItem(shop);
                                setShowEditMenuForm(true);
                              }}
                              className="flex items-center gap-1 px-3 py-1 text-xs bg-yellow-500 text-white rounded hover:bg-yellow-600 transition cursor-pointer"
                              title="Update Menu Item"
                            >
                              <FaEdit className="text-xs" /> Update
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="px-4 py-4 text-center text-gray-500">
                          No shops found 
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Add Menu Item Form */}
            {showAddMenuForm && selectedShopForMenu && (
              <div className="bg-white rounded-2xl shadow-lg p-6 mt-8">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-bold text-gray-800">Add Menu Item</h2>
                    <p className="text-sm text-gray-600">Shop: {selectedShopForMenu.name}</p>
                  </div>

                  {/* cross button */}
                  <button
                    onClick={() => setShowAddMenuForm(false)}
                    className="text-gray-600 hover:text-gray-900 text-2xl"
                  >
                    ×
                  </button>

                </div>
                <form onSubmit={handleAddMenuItem} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Item Name"
                    value={menuFormData.name}
                    onChange={(e) => setMenuFormData({ ...menuFormData, name: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Category"
                    value={menuFormData.category}
                    onChange={(e) => setMenuFormData({ ...menuFormData, category: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                  <textarea
                    placeholder="Description"
                    value={menuFormData.description}
                    onChange={(e) => setMenuFormData({ ...menuFormData, description: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary sm:col-span-2"
                  />
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Price"
                    value={menuFormData.price}
                    onChange={(e) => setMenuFormData({ ...menuFormData, price: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                  <input
                    type="url"
                    placeholder="Image URL"
                    value={menuFormData.image}
                    onChange={(e) => setMenuFormData({ ...menuFormData, image: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                  <div className="sm:col-span-2 flex gap-2">

                    {/* Add and Cancel buttons */}
                    <button
                      type="submit"
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition cursor-pointer"
                    >
                      Add Item
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => setShowAddMenuForm(false)}
                      className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-400 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Edit Menu Item Form */}
            {showEditMenuForm && editingMenuItem && (
              <div className="bg-white rounded-2xl shadow-lg p-6 mt-8">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-bold text-gray-800">Edit Menu Item</h2>
                    <p className="text-sm text-gray-600">Item: {editingMenuItem.name}</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowEditMenuForm(false);
                      setEditingMenuItem(null);
                    }}
                    className="text-gray-600 hover:text-gray-900 text-2xl"
                  >
                    ×
                  </button>
                </div>
                <form onSubmit={handleUpdateMenuItem} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Item Name"
                    value={menuFormData.name}
                    onChange={(e) => setMenuFormData({ ...menuFormData, name: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Category"
                    value={menuFormData.category}
                    onChange={(e) => setMenuFormData({ ...menuFormData, category: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                  <textarea
                    placeholder="Description"
                    value={menuFormData.description}
                    onChange={(e) => setMenuFormData({ ...menuFormData, description: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary sm:col-span-2"
                  />
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Price"
                    value={menuFormData.price}
                    onChange={(e) => setMenuFormData({ ...menuFormData, price: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                  <input
                    type="url"
                    placeholder="Image URL"
                    value={menuFormData.image}
                    onChange={(e) => setMenuFormData({ ...menuFormData, image: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                  <div className="sm:col-span-2 flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition cursor-pointer"
                    >
                      Update Item
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowEditMenuForm(false);
                        setEditingMenuItem(null);
                      }}
                      className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-400 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}
          </>
        )}

        {activeTab === 'staff' && (
          <>
            {/* Add Staff Button */}
            <div className="mb-8">
              <button
                onClick={() => setShowAddStaffForm(!showAddStaffForm)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition cursor-pointer"
              >
                <FaPlus /> Add New Staff
              </button>
            </div>

            {/* Add Staff Form */}
            {showAddStaffForm && (
              <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
                <h2 className="text-lg font-bold text-gray-800 mb-4">Add New Staff Member</h2>
                {generatedStaffId ? (
                  <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded mb-4">
                    <p className="text-sm font-semibold text-green-700 mb-2">✓ Staff Created Successfully!</p>
                    <div className="flex items-center justify-between bg-white p-3 rounded border border-green-200">
                      <div>
                        <p className="text-xs text-gray-600">Staff ID</p>
                        <p className="text-lg font-mono font-bold text-green-700">{generatedStaffId}</p>
                      </div>
                      <button
                        onClick={() => handleCopyStaffId(generatedStaffId)}
                        className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition cursor-pointer"
                      >
                        <FaCopy /> Copy ID
                      </button>
                    </div>
                    <p className="text-xs text-gray-600 mt-3">Auto-generated IDs: SK for Shopkeepers, DR for Drivers</p>
                  </div>
                ) : (
                  <form onSubmit={handleAddStaff} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={staffFormData.name}
                      onChange={(e) => setStaffFormData({ ...staffFormData, name: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      required
                    />
                    <select
                      value={staffFormData.role}
                      onChange={(e) => setStaffFormData({ ...staffFormData, role: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      required
                    >
                      <option value="shopkeeper">Shopkeeper</option>
                      <option value="driver">Driver</option>
                    </select>
                    <input
                      type="password"
                      placeholder="Password"
                      value={staffFormData.password}
                      onChange={(e) => setStaffFormData({ ...staffFormData, password: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary sm:col-span-2"
                      required
                    />
                    {staffFormData.role === 'shopkeeper' && (
                      <select
                        value={staffFormData.shopId}
                        onChange={(e) => setStaffFormData({ ...staffFormData, shopId: e.target.value })}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary sm:col-span-2"
                      >
                        <option value="">Assign Shop (Optional)</option>
                        {shops.map((shop) => (
                          <option key={shop._id} value={shop._id}>
                            {shop.name}
                          </option>
                        ))}
                      </select>
                    )}

                    {staffFormData.role === 'driver' && (
                      <input
                        type="tel"
                        placeholder="Mobile Number"
                        value={staffFormData.phone}
                        onChange={(e) => setStaffFormData({ ...staffFormData, phone: e.target.value })}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary sm:col-span-2"
                        required
                      />
                    )}  

                    <button
                      type="submit"
                      className="col-span-1 sm:col-span-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition cursor-pointer"
                    >
                      Create Staff & Generate ID
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Staff List */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="p-6 border-b">
                <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  <FaUsers /> All Staff Members
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">Name</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">Staff ID</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">Role</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">Assigned Shop</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">Mobile No.</th>
                      <th className="px-4 py-3 text-center font-semibold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {staff.length > 0 ? (
                      staff.map((member) => (
                        <tr key={member._id} className="hover:bg-gray-50 transition">
                          <td className="px-4 py-3 font-medium text-gray-900">{member.name}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <code className="text-xs bg-gray-100 px-2 py-1 rounded font-mono text-gray-700">
                                {member.staffId}
                              </code>
                              <button
                                onClick={() => handleCopyStaffId(member.staffId)}
                                className="text-gray-500 hover:text-primary transition cursor-pointer"
                                title="Copy Staff ID"
                              >
                                <FaCopy className="text-xs" />
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              member.role === 'shopkeeper'
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-purple-100 text-purple-700'
                            }`}>
                              {member.role === 'shopkeeper' ? 'Shopkeeper' : 'Driver'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-gray-600">
                            {member.shopId ? member.shopId.name : '-'}
                          </td>

                          <td className="px-4 py-3 text-gray-600">
                            {member.shopId ? member.shopId.phone : member.phone || '-'}
                          </td>

                          {/* Delete staff member button  */}
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => handleDeleteStaff(member._id)}
                              className="flex items-center justify-center gap-1 px-3 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 transition cursor-pointer"
                              title="Delete Staff"
                            >
                              <FaTrash className="text-xs" /> Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="px-4 py-4 text-center text-gray-500">
                          No staff members found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {activeTab === 'contacts' && (
          <Contacts />
        )}
        
        {activeTab === 'products' && (
        shops.length === 0 ? (
          <div className="text-center p-8 text-gray-500">
            Please create a shop first to manage products.
          </div>
        ) : (
          <div className="max-w-6xl mx-auto">
            {/* SHOP SELECTOR DROPDOWN */}
            <div className="mb-6 bg-gray-50 p-4 rounded-lg flex items-center gap-4 border">
              <label className="font-semibold text-gray-700">Select Shop to Manage:</label>
              <select 
                value={selectedShopId}
                onChange={(e) => setSelectedShopId(e.target.value)}
                className="border-gray-300 border rounded-md p-2 shadow-sm focus:border-green-500 focus:ring-green-500 bg-white min-w-[200px]"
              >
                {/* Implicit Return (No 'return' keyword needed) */}
                {shops.map((shop) => (
                  <option key={shop._id} value={shop._id}>
                    {shop.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Render Product Manager for the SELECTED shop only */}
            {selectedShopId && (
              <ProductManagement 
                key={selectedShopId} // Key ensures component resets when shop changes
                shopId={selectedShopId} 
              />
            )}
          </div>
        )
        )}
        
  

      </div>
    </div>
  );
};

export default AdminDashboard;