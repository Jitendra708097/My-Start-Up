const User = require('../models/User');
const Shop = require('../models/Shop');
const jwt = require('jsonwebtoken');
const redisClient = require('../config/redis');

const userMiddleware = async (req, res, next) => {
    console.log('User middleware invoked');
    try {
        const { token } = req.cookies;
        console.log('Token from cookies:', req.cookies);
        if (!token) {
            throw new Error('Authentication token is missing');
        }

        // CRITICAL FIX: CHECK REDIS BLACKLIST FIRST
        const isBlacklisted = await redisClient.exists(`blacklist:${token}`);
        if (isBlacklisted) {
            return res.status(401).json({ message: 'Token has been revoked. Please login again.' });
        }

        const payload = jwt.verify(token, process.env.JWT_SECRET);
        if (!payload) {
            throw new Error('Invalid authentication token');
        }
        console.log("payload: ",payload);

        const { _id } = payload;
        if (!_id) {
            throw new Error('Invalid token payload');
        }

        const user = await User.findById(_id).select('-password');
        if (!user) {
            throw new Error('User not found');
        }
        
        console.log("Authentication successful");
        
        // If the user is a shopkeeper, attach their shopId for frontend convenience
        if (user.role === 'shopkeeper') {
            try {
                const shop = await Shop.findOne({ ownerId: user._id }).select('_id');
                if (shop) user.shopId = shop._id;
            } catch (e) {
                console.error('Failed to lookup shop for user:', e.message || e);
            }
        }

        req.user = user;
        req.token = token;  // Store token for logout operations
        console.log('req.user', req.user);
        next();
    } catch (error) {
        res.status(401).json({ message: error.message });
    }
};

module.exports = userMiddleware;