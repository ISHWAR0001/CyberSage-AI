const rateLimit = require("express-rate-limit");
const { RedisStore } = require("rate-limit-redis");

const redisClient = require("../config/redis");

exports.loginLimiter = rateLimit({
  store: new RedisStore({
    sendCommand: (...args) =>
      redisClient.sendCommand(args),
  }),

  windowMs: 15 * 60 * 1000,

  max: 50,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many login attempts. Please try again after 15 minutes.",
  },
});

exports.forgotPasswordLimiter = rateLimit({
  store: new RedisStore({
    sendCommand: (...args) =>
      redisClient.sendCommand(args),
  }),

  windowMs: 60 * 60 * 1000,

  max: 3,

  message: {
    success: false,
    message:
      "Too many password reset requests. Please try again after 1 hour.",
  },
});

exports.changePasswordLimiter = rateLimit({
  store: new RedisStore({
    sendCommand: (...args) =>
      redisClient.sendCommand(args),
    prefix: "rl:change-password:",
  }),

  windowMs: 60 * 60 * 1000,

  max: 3,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many password change attempts. Please try again after 1 hour.",
  },
});

exports.assistantLimiter = rateLimit({
  store: new RedisStore({
    sendCommand: (...args) =>
      redisClient.sendCommand(args),
    prefix: "rl:assistant:",
  }),

  windowMs: 15 * 60 * 1000,

  max: 20,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many AI requests. Please try again after 15 minutes.",
  },
});


exports.scannerLimiter = rateLimit({
  store: new RedisStore({
    sendCommand: (...args) =>
      redisClient.sendCommand(args),
    prefix: "rl:scanner:",
  }),

  windowMs: 15 * 60 * 1000,

  max: 5,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many scan requests. Please try again after 15 minutes.",
  },
});