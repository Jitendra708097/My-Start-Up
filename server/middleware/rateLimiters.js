const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis').RedisStore;
let redisClient;

// Initialize Redis client with error handling
try {
  redisClient = require('../config/redis');
  
  redisClient.on('error', (err) => {
    console.warn('⚠️ Redis connection error:', err.message);
  });

  redisClient.on('ready', () => {
    console.log('✅ Redis connected for rate limiting');
  });

  redisClient.on('end', () => {
    console.warn('⚠️ Redis connection closed');
  });
} catch (error) {
  console.warn('⚠️ Redis not available. Using in-memory store for all rate limiters.');
  redisClient = null;
}

// Helper to create rate limiter with Redis or memory fallback
const createLimiter = (options) => {
  // Extract custom options that aren't part of express-rate-limit
  const { prefix, ...rateLimitOptions } = options;
  
  // Check if redisClient exists and is ready
  if (redisClient && redisClient.isReady) {
    try {
      const sendCommand = async (cmd, args) => {
        try {
          return await redisClient[cmd](...args);
        } catch (error) {
          console.error(`Redis command ${cmd} error:`, error);
          throw error;
        }
      };

      console.log(`✅ Using Redis store for: ${prefix || 'rate-limit'}`);
      return rateLimit({
        ...rateLimitOptions,
        store: new RedisStore({
          sendCommand,
          prefix: prefix || 'rl:'
        })
      });
    } catch (error) {
      console.warn('⚠️ Failed to create Redis store, falling back to memory:', error.message);
    }
  }
  
  // Fallback to memory store
  console.log(`📝 Using memory store for: ${prefix || 'rate-limit'}`);
  return rateLimit(rateLimitOptions);
};

// 🚫 Strict limit for login/signup
const authLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 5,                     // 5 attempts max
  message: 'Too many login attempts. Please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => process.env.NODE_ENV === 'test',
  prefix: 'rl:auth:'
});

// 🔄 Moderate limit for API
const apiLimiter = createLimiter({
  windowMs: 60 * 1000,  // 1 minute
  max: 30,              // 30 requests per minute
  message: 'Too many requests. Please slow down.',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting in test environment
    if (process.env.NODE_ENV === 'test') {
      return true;
    }
    
    // Skip rate limiting for safe, read-only endpoints and auth flows
    const safePaths = [
      '/api/auth/check-auth',
      '/api/auth/google',
      '/api/auth/google/callback',
      '/api/user/me',
      '/api/shops',
      '/api/products'
    ];
    return safePaths.some(path => req.path.startsWith(path));
  },
  prefix: 'rl:api:'
});

// 🛍️ Strict limit for orders
const orderLimiter = createLimiter({
  windowMs: 60 * 1000,
  max: 5,
  message: 'Too many orders. Please wait before placing another.',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => process.env.NODE_ENV === 'test',
  prefix: 'rl:order:'
});

// 🔐 Strict limit for payment verification
const paymentLimiter = createLimiter({
  windowMs: 60 * 1000,
  max: 10,
  message: 'Too many payment attempts. Please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => process.env.NODE_ENV === 'test',
  prefix: 'rl:payment:'
});

// 📤 Upload limiter for file uploads
const uploadLimiter = createLimiter({
  windowMs: 60 * 1000,
  max: 10,
  message: 'Too many upload attempts. Please wait before uploading again.',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => process.env.NODE_ENV === 'test',
  prefix: 'rl:upload:'
});

// 🔍 Search limiter (more lenient)
const searchLimiter = createLimiter({
  windowMs: 60 * 1000,
  max: 60,
  message: 'Too many search requests. Please slow down.',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => process.env.NODE_ENV === 'test',
  prefix: 'rl:search:'
});

module.exports = { 
  authLimiter, 
  apiLimiter, 
  orderLimiter, 
  paymentLimiter,
  uploadLimiter,
  searchLimiter
};