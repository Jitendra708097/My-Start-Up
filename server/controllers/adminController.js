const User = require('../models/User');
const Shop = require('../models/Shop');
const bcrypt = require('bcryptjs');

// Generate unique Staff ID
const generateStaffId = async (role) => {
  const prefix = role === 'shopkeeper' ? 'SK' : 'DR';
  const count = await User.countDocuments({ role });
  const newId = `${prefix}_${String(count + 1).padStart(5, '0')}`;
  
  // Check if ID already exists (rare case)
  const exists = await User.findOne({ staffId: newId });
  if (exists) {
    return generateStaffId(role); // Recursively try again
  }
  return newId;
};

// Create a Shopkeeper/Driver Account with auto-generated ID
const createStaff = async (req, res) => {
  try {
    const { name, password, role, shopId } = req.body;
    
    // Generate unique Staff ID
    const staffId = await generateStaffId(role);

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const userData = {
      name,
      staffId,
      password: hashedPassword,
      role, // 'shopkeeper' or 'driver'
      phone: req.body.phone || ''
    };

    // If shopkeeper, link to shop
    if (role === 'shopkeeper' && shopId) {
      const shop = await Shop.findById(shopId);
      if (!shop) return res.status(404).json({ message: "Shop not found" });
      userData.shopId = shopId;
    }
    
    const user = await User.create(userData);

    res.json({ success: true, data: { user, staffId } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all staff members
const getAllStaff = async (req, res) => {
  try {

    const staff = await User.find({ role: { $in: ['shopkeeper', 'driver'] } }).populate('shopId', 'name phone address');
    res.json({ success: true, data: staff });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get staff by ID
const getStaffById = async (req, res) => {
  try {
    const staff = await User.findById(req.params.id).populate('shopId', 'name address');
    if (!staff) return res.status(404).json({ message: "Staff not found" });
    res.json({ success: true, data: staff });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete staff member
const deleteStaff = async (req, res) => {
  try {
    const staff = await User.findByIdAndDelete(req.params.id);
    if (!staff) return res.status(404).json({ message: "Staff not found" });
    res.json({ success: true, message: "Staff deleted successfully", data: staff });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create a Shop & Link to Shopkeeper
const createShop = async (req, res) => {
  try {
    const { name, address, lat, lng, tags, ownerStaffId } = req.body;

    // Find the Shopkeeper User
    const owner = await User.findOne({ staffId: ownerStaffId, role: 'shopkeeper' });
    if (!owner) return res.status(404).json({ message: "Shopkeeper Staff ID not found" });

    // Create Shop
    const shop = await Shop.create({
      name,
      ownerId: owner._id,
      address,
      tags,
      location: { type: "Point", coordinates: [lng, lat] }
    });

    // Link Shop back to User (for easy login lookup)
    owner.shopId = shop._id;
    await owner.save();

    res.json({ success: true, shop });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { createStaff, createShop, getAllStaff, getStaffById, deleteStaff };