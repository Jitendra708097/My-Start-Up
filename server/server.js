require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const passport = require('passport');
require('./config/passport'); // Load Passport Strategy
require('./config/redis');    // Connect Redis
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');

// Import rate limiters
const { apiLimiter, authLimiter, orderLimiter, paymentLimiter } = require('./middleware/rateLimiters');

// Import route modules
const authRoutes = require('./routes/authRoutes');
const shopRoutes = require('./routes/shopRoutes');
const userRoutes = require('./routes/userRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');
const productRouter = require('./routes/productRouter');
const cartRouter = require('./routes/cartRoutes');
const addressRoutes = require('./routes/addressRoutes');
const driverRoutes = require('./routes/driverRoutes');
const reviewRoutes = require('./routes/reviewRoutes');

// 1. Connect Database with optimized connection pool
connectDB();
mongoose.connection.on('connected', () => {
  console.log('MongoDB connected with optimized pool');
});

const app = express();

// 2. Middleware
// CORS: Allow only trusted origins
app.use(cors({ 
  origin: process.env.CLIENT_URL || 'http://localhost:5173', 
  credentials: true 
}));

app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));  // Limit payload size
app.use(express.urlencoded({ limit: '10mb' }));
app.use(passport.initialize());

// CRITICAL: Apply rate limiters to all API routes
app.use('/api/', apiLimiter);

// 3. Routes with specific rate limiters
app.use('/api/auth/staff-login', authLimiter);
app.use('/api/auth/google-login', authLimiter);
app.use('/api/auth/staff-signup', authLimiter);

app.use('/api/orders', orderLimiter);
app.use('/api/orders/:id/verify-payment', paymentLimiter);

app.use('/api/auth', authRoutes);
app.use('/api/shops', shopRoutes);
app.use('/api/user', userRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/products', productRouter);
app.use('/api/cart', cartRouter);
app.use('/api/address', addressRoutes);
app.use('/api/driver', driverRoutes);
app.use('/api/reviews', reviewRoutes);

// 4. Error handling middleware
app.use((err, req, res, next) => {
  console.error('Global error handler:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 5. Start server
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

// 6. Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    mongoose.connection.close(false, () => {
      console.log('MongoDB connection closed');
      process.exit(0);
    });
  });
});