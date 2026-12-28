const { createClient } = require("redis");

let redisClient;
let connectionPromise;

const getRedisClient = async () => {
  if (!process.env.REDIS_URL) {
    throw new Error("REDIS_URL is not configured.");
  }

  if (!redisClient) {
    redisClient = createClient({
      url: process.env.REDIS_URL,
    });

    redisClient.on("error", (error) => {
      console.error("Redis Error:", error.message);
    });
  }

  if (redisClient.isReady) {
    return redisClient;
  }

  if (!connectionPromise) {
    connectionPromise = redisClient.connect().catch((error) => {
      connectionPromise = null;
      throw error;
    });
  }

  await connectionPromise;

  return redisClient;
};

const sendRedisCommand = async (...args) => {
  const client = await getRedisClient();
  return client.sendCommand(args);
};

module.exports = {
  getRedisClient,
  sendRedisCommand,
};