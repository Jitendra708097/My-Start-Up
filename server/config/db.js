const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // CRITICAL: Optimized connection pool for scalability
    await mongoose.connect(process.env.MONGO_URI, {
      maxPoolSize: 50,                    // Increase from default 10
      minPoolSize: 10,                    // Maintain minimum connections
      socketTimeoutMS: 45000,             // 45 second timeout
      serverSelectionTimeoutMS: 5000,     // 5 second server selection timeout
      retryWrites: true,                  // Enable transaction support
      maxIdleTimeMS: 30000                // Close idle connections after 30s
    });
    console.log('✅ MongoDB Connected with optimized pool (Max: 50, Min: 10)');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error);
    process.exit(1);
  }
};

module.exports = connectDB;