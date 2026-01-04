const User = require('../models/User');
const Address = require('../models/Address');
const jwt = require('jsonwebtoken');
const redisClient = require('../config/redis');

//  Save Address
const saveAddress = async (req, res) => {
  // console.log("Req body of address: ", req.body);
  try {
    
    
    const newAddress = await Address.create(req.body);
    
    // console.log("New address created: ", newAddress);
    
    // Return success response
    res.status(201).json({
      success: true,
      message: "Address created successfully",
      data: newAddress
    });
  } catch (error) {
    console.error("Error saving address:", error);
    
    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        success: false,
        error: 'Validation Error',
        details: validationErrors 
      });
    }
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(400).json({ 
        success: false,
        error: 'Duplicate entry found' 
      });
    }
    
    res.status(500).json({ 
      success: false,
      error: 'Internal server error',
      message: error.message 
    });
  }
};

//  Get Profile
const getMe = async (req, res) => {
    try {
        // req.user contains the decoded JWT payload (e.g., { id: 1, username: '...' })
        const userId = req.user._id;

        // TODO: Replace this with your actual DB call
        const user = await User.findById(userId).select('-password'); 

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({data: user});
    } catch (error) {
        res.status(500).json({ message: 'Error fetching profile' });
    }
};

const fetchAddresses = async(req,res) => {
  const userId = req.user._id;
  // console.log("userId: ",userId);
  const address = await Address.findOne(userId);
  res.status(200).json({ message: "Addresses Fetched Successfully.", data:address});
}

// --- Delete My Account ---
const deleteUser = async (req, res) => {
  const token = req.cookies && req.cookies.token;
  const userId = req.user._id;

  try {
    // 1. Delete User from Database
    const response = await User.findByIdAndDelete(userId);
    if (!response) {
      return res.status(404).json({ message: 'User not found' });
    }

    // console.log(`User ${userId} deleted from DB`);

    // 2. Blacklist the Token (same pattern as logout)
    if (token) {
      const decoded = jwt.decode(token) || {};
      const expiresIn = (decoded.exp || 0) - Math.floor(Date.now() / 1000);

      if (expiresIn > 0) {
        try {
          await redisClient.set(`token:${token}`, 'true', { EX: expiresIn });
        } catch (redisErr) {
          console.error('Redis set failed during account delete:', redisErr.message || redisErr);
        }
      }
    }

    // 3. Clear the cookie
    res.clearCookie('token');

    res.json({ message: 'Account deleted and logged out successfully' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error deleting account' });
  }
}

module.exports = { saveAddress, getMe, fetchAddresses, deleteUser };