const Address = require('../models/Address');
const User = require('../models/User');

// @desc    Save new address
// @route   POST /api/user/address
// @access  Private
const saveAddress = async (req, res) => {
  try {
    // console.log("Request body:", req.body);
    
    // Extract and validate required fields
    const requiredFields = ['name', 'mobileNumber', 'houseNumber', 'street', 'area', 'city', 'state', 'pincode'];
    const missingFields = [];
    
    requiredFields.forEach(field => {
      if (!req.body[field] || req.body[field].trim() === '') {
        missingFields.push(field);
      }
    });
    
    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missingFields.join(', ')}`
      });
    }
    
    // Validate mobile number
    const mobileRegex = /^[6-9]\d{9}$/;
    if (!mobileRegex.test(req.body.mobileNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid Indian mobile number'
      });
    }
    
    // Validate pincode
    const pincodeRegex = /^\d{6}$/;
    if (!pincodeRegex.test(req.body.pincode)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid 6-digit pincode'
      });
    }
    
    // Check if similar address already exists
    const existingAddress = await Address.findOne({
      userId: req.user._id,
      houseNumber: req.body.houseNumber.trim(),
      street: req.body.street.trim(),
      area: req.body.area.trim(),
      city: req.body.city.trim(),
      pincode: req.body.pincode.trim()
    });
    
    if (existingAddress && existingAddress.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Similar address already exists'
      });
    }
    
    // Prepare address data
    const addressData = {
      userId: req.user._id,
      name: req.body.name.trim(),
      mobileNumber: req.body.mobileNumber.trim(),
      houseNumber: req.body.houseNumber.trim(),
      street: req.body.street.trim(),
      area: req.body.area.trim(),
      city: req.body.city.trim(),
      state: req.body.state.trim(),
      pincode: req.body.pincode.trim(),
      label: req.body.label || 'Home',
      isDefault: false,
      isActive: true
    };
    
    // Add optional fields
    if (req.body.landmark) {
      addressData.landmark = req.body.landmark.trim();
    }
    
    if (req.body.buildingName) {
      addressData.buildingName = req.body.buildingName.trim();
    }
    
    if (req.body.deliveryInstructions) {
      addressData.deliveryInstructions = req.body.deliveryInstructions.trim();
    }
    
    // Check if this is the first address
    const addressCount = await Address.countDocuments({ 
      userId: req.user._id, 
      isActive: true 
    });
    
    // If first address, set as default
    if (addressCount === 0) {
      addressData.isDefault = true;
    }
    
    // Create new address
    const newAddress = await Address.create(addressData);
    
    // If requested to set as default
    if (req.body.setAsDefault && !addressData.isDefault) {
      await Address.updateMany(
        { userId: req.user._id, _id: { $ne: newAddress._id } },
        { isDefault: false }
      );
      newAddress.isDefault = true;
      await newAddress.save();
    }
    
    // Get all active addresses for the user
    const allAddresses = await Address.find({ 
      userId: req.user._id, 
      isActive: true 
    }).sort({ isDefault: -1, createdAt: -1 });
    
    // console.log("New address created successfully:", newAddress._id);
    
    res.status(201).json({
      success: true,
      message: 'Address saved successfully',
      data: allAddresses
    });
    
  } catch (error) {
    console.error("Error saving address:", error);
    
    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
        errors: messages
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get all addresses for a user
// @route   GET /api/user/address
// @access  Private
const getUserAddresses = async (req, res) => {

  console.log("user: ",req.user);
  try {
    const addresses = await Address.find({ 
      userId: req.user._id, 
      isActive: true 
    }).sort({ isDefault: -1, createdAt: -1 });

    // console.log("address: ",addresses);
    
    res.status(200).json({
      success: true,
      count: addresses.length,
      data: addresses
    });
    
  } catch (error) {
    console.error("Error fetching addresses:", error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get single address by ID
// @route   GET /api/user/address/:id
// @access  Private
const getAddressById = async (req, res) => {
  try {
    const address = await Address.findOne({
      _id: req.params.id,
      userId: req.user._id,
      isActive: true
    });
    
    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: address
    });
    
  } catch (error) {
    console.error("Error fetching address:", error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update address
// @route   PUT /api/user/address/:id
// @access  Private
const updateAddress = async (req, res) => {
  try {
    const addressId = req.params.id;
    const userId = req.user._id;
    
    // Find the address
    let address = await Address.findOne({
      _id: addressId,
      userId: userId,
      isActive: true
    });
    
    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }
    
    // Validate mobile number if provided
    if (req.body.mobileNumber) {
      const mobileRegex = /^[6-9]\d{9}$/;
      if (!mobileRegex.test(req.body.mobileNumber)) {
        return res.status(400).json({
          success: false,
          message: 'Please enter a valid Indian mobile number'
        });
      }
      req.body.mobileNumber = req.body.mobileNumber.trim();
    }
    
    // Validate pincode if provided
    if (req.body.pincode) {
      const pincodeRegex = /^\d{6}$/;
      if (!pincodeRegex.test(req.body.pincode)) {
        return res.status(400).json({
          success: false,
          message: 'Please enter a valid 6-digit pincode'
        });
      }
      req.body.pincode = req.body.pincode.trim();
    }
    
    // Update address
    address = await Address.findByIdAndUpdate(
      addressId,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    
    res.status(200).json({
      success: true,
      message: 'Address updated successfully',
      data: address
    });
    
  } catch (error) {
    console.error("Error updating address:", error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Delete address (soft delete)
// @route   DELETE /api/user/address/:id
// @access  Private
const deleteAddress = async (req, res) => {
  try {
    const addressId = req.params.id;
    const userId = req.user._id;
    
    // Find the address
    const address = await Address.findOne({
      _id: addressId,
      userId: userId,
      isActive: true
    });
    
    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }
    
    // Soft delete (mark as inactive)
    address.isActive = false;
    await address.save();
    
    // If deleted address was default, set another as default
    if (address.isDefault) {
      const remainingAddresses = await Address.find({
        userId: userId,
        isActive: true,
        _id: { $ne: addressId }
      }).sort({ createdAt: -1 });
      
      if (remainingAddresses.length > 0) {
        await Address.findByIdAndUpdate(
          remainingAddresses[0]._id,
          { isDefault: true }
        );
      }
    }
    
    // Get updated address list
    const updatedAddresses = await Address.find({
      userId: userId,
      isActive: true
    }).sort({ isDefault: -1, createdAt: -1 });
    
    res.status(200).json({
      success: true,
      message: 'Address deleted successfully',
      data: updatedAddresses
    });
    
  } catch (error) {
    console.error("Error deleting address:", error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Set address as default
// @route   PUT /api/user/address/:id/default
// @access  Private
const setDefaultAddress = async (req, res) => {
  try {
    const addressId = req.params.id;
    const userId = req.user._id;
    
    // Find the address
    const address = await Address.findOne({
      _id: addressId,
      userId: userId,
      isActive: true
    });
    
    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }
    
    // Unset all other addresses as default
    await Address.updateMany(
      { userId: userId, _id: { $ne: addressId } },
      { isDefault: false }
    );
    
    // Set this address as default
    address.isDefault = true;
    await address.save();
    
    res.status(200).json({
      success: true,
      message: 'Default address updated successfully',
      data: address
    });
    
  } catch (error) {
    console.error("Error setting default address:", error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get default address
// @route   GET /api/user/address/default
// @access  Private
const getDefaultAddress = async (req, res) => {
  try {
    const address = await Address.findOne({
      userId: req.user._id,
      isDefault: true,
      isActive: true
    });
    
    if (!address) {
      // If no default, get the most recent address
      const recentAddress = await Address.findOne({
        userId: req.user._id,
        isActive: true
      }).sort({ createdAt: -1 });
      
      if (!recentAddress) {
        return res.status(404).json({
          success: false,
          message: 'No addresses found'
        });
      }
      
      return res.status(200).json({
        success: true,
        message: 'No default address set, returning most recent',
        data: recentAddress
      });
    }
    
    res.status(200).json({
      success: true,
      data: address
    });
    
  } catch (error) {
    console.error("Error fetching default address:", error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

module.exports = { saveAddress, getAddressById, getUserAddresses, getDefaultAddress, setDefaultAddress, deleteAddress, updateAddress};