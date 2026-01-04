// redisClient.js - Redis v4+
const { createClient } = require('redis');

const client = createClient({
  username: process.env.REDIS_NAME,
  password: process.env.REDIS_PASSWORD,
  socket: {
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT
  }
});

// Connect to Redis
(async () => {
  try {
    await client.connect();
    console.log('Redis connected successfully');
  } catch (error) {
    console.error('Redis connection error:', error);
  }
})();

client.on('error', (err) => {
  console.error('Redis Client Error:', err);
});

module.exports = client;

// Usage: Now you can use await directly
// const exists = await client.exists(`blacklist:${token}`);