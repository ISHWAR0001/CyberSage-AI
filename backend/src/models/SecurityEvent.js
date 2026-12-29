const mongoose = require("mongoose");

const securityEventSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    eventType: {
      type: String,
      enum: [
        "login_success",
        "login_failed",
        "account_locked",
        "suspicious_login",
      ],
      required: true,
      index: true,
    },

    severity: {
      type: String,
      enum: ["Critical", "High", "Medium", "Low", "Info"],
      required: true,
      default: "Info",
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    deviceInfo: {
      type: String,
      default: "Unknown Device",
    },

    ipAddress: {
      type: String,
      default: "",
    },

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    occurredAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

securityEventSchema.index({ user: 1, occurredAt: -1 });

module.exports = mongoose.model("SecurityEvent", securityEventSchema);