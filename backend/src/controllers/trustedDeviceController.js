const crypto = require("crypto");
const TrustedDevice = require("../models/TrustedDevice");
const LoginApproval = require("../models/LoginApproval");
const sendEmail = require("../services/emailService");
const User = require("../models/User");
const RefreshToken = require("../models/RefreshToken");
const { deviceApprovalEmail } = require("../services/emailTemplates");
const SecurityEvent = require("../models/SecurityEvent");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../services/tokenService");

// Hash sensitive tokens before storing them in MongoDB.
const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const getTrustedDeviceCookieName = (userId) => `trustedDevice_${userId}`;

// Get device and IP information.
const getRequestDeviceInfo = (req) => {
  const UAParser = require("ua-parser-js");
  const parser = new UAParser(req.headers["user-agent"]);

  const browser = parser.getBrowser().name || "Unknown Browser";
  const os = parser.getOS().name || "Unknown OS";

  return {
    deviceInfo: `${browser} on ${os}`,
    ipAddress: req.headers["x-forwarded-for"] || req.socket.remoteAddress || "",
  };
};

const logSecurityEvent = async ({
  userId,
  eventType,
  severity,
  title,
  description,
  deviceInfo,
  ipAddress,
  metadata = {},
}) => {
  try {
    await SecurityEvent.create({
      user: userId,
      eventType,
      severity,
      title,
      description,
      deviceInfo: deviceInfo || "Unknown Device",
      ipAddress: ipAddress || "",
      metadata,
      occurredAt: new Date(),
    });
  } catch (error) {
    console.error("Security event logging failed:", error.message);
  }
};

// Create a new login approval request.
// This helper will be called from authController later.
exports.createLoginApproval = async ({
  user,
  deviceInfo,
  ipAddress,
  socketId,
  loginMethod = "password",
}) => {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);

  const approval = await LoginApproval.create({
    user: user._id,
    tokenHash,
    deviceInfo,
    ipAddress,
    socketId: socketId || "",
    loginMethod,
    status: "pending",
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
  });

  const frontendUrl = process.env.FRONTEND_URL;

  if (!frontendUrl) {
    await LoginApproval.findByIdAndDelete(approval._id);
    throw new Error("FRONTEND_URL is not configured.");
  }

  const approvalUrl = `${frontendUrl.replace(/\/$/, "")}/approve-device/${rawToken}`;

  try {
    await sendEmail({
      email: user.email,
      subject: "New Device Login Approval - CyberSage AI",
      html: deviceApprovalEmail(deviceInfo, ipAddress, approvalUrl),
    });
  } catch (error) {
    await LoginApproval.findByIdAndDelete(approval._id);
    throw error;
  }

  return {
    approvalId: approval._id,
    approvalToken: rawToken,
  };
};

// Approve a login request.
exports.approveLoginRequest = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { rememberDevice } = req.body;

    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({
        success: false,
        message: "Invalid approval link.",
      });
    }

    if (typeof rememberDevice !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Please specify whether to trust this device.",
      });
    }

    const approval = await LoginApproval.findOne({
      tokenHash: hashToken(token),
      status: "pending",
      expiresAt: { $gt: new Date() },
    });

    if (!approval) {
      return res.status(400).json({
        success: false,
        message: "This approval request is invalid, expired, or already used.",
      });
    }

    approval.rememberDevice = rememberDevice;
    approval.status = "approved";

    await approval.save();

    return res.status(200).json({
      success: true,
      message:
        "Login request approved. Return to the device where you started logging in.",
    });
  } catch (error) {
    next(error);
  }
};

// Reject a login request.
exports.rejectLoginRequest = async (req, res, next) => {
  try {
    const { token } = req.params;

    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({
        success: false,
        message: "Invalid approval link.",
      });
    }

    const approval = await LoginApproval.findOne({
      tokenHash: hashToken(token),
      status: "pending",
      expiresAt: { $gt: new Date() },
    });

    if (!approval) {
      return res.status(400).json({
        success: false,
        message: "This approval request is invalid, expired, or already used.",
      });
    }

    approval.status = "rejected";
    await approval.save();

    return res.status(200).json({
      success: true,
      message: "Login request rejected.",
    });
  } catch (error) {
    next(error);
  }
};

// Check whether the original login request has been approved.
exports.getLoginApprovalStatus = async (req, res, next) => {
  try {
    const { token } = req.body;

    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({
        success: false,
        message: "Invalid approval token.",
      });
    }

    const approval = await LoginApproval.findOne({
      tokenHash: hashToken(token),
    });

    if (!approval) {
      return res.status(404).json({
        success: false,
        message: "Approval request not found.",
      });
    }

    if (approval.expiresAt <= new Date() && approval.status === "pending") {
      approval.status = "rejected";
      await approval.save();
    }

    return res.status(200).json({
      success: true,
      status: approval.status,
      message:
        approval.status === "approved"
          ? "Login approved."
          : approval.status === "rejected"
            ? "Login rejected or expired."
            : "Waiting for approval.",
    });
  } catch (error) {
    next(error);
  }
};

// List trusted devices belonging to the logged-in user.
exports.getTrustedDevices = async (req, res, next) => {
  try {
    const devices = await TrustedDevice.find({
      user: req.user.id,
      expiresAt: { $gt: new Date() },
    })
      .select("-deviceTokenHash")
      .sort({ lastUsedAt: -1 });

    return res.status(200).json({
      success: true,
      count: devices.length,
      devices,
    });
  } catch (error) {
    next(error);
  }
};

// Revoke one trusted device.
exports.revokeTrustedDevice = async (req, res, next) => {
  try {
    const device = await TrustedDevice.findOneAndDelete({
      _id: req.params.deviceId,
      user: req.user.id,
    });

    if (!device) {
      return res.status(404).json({
        success: false,
        message: "Trusted device not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Trusted device revoked successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// Complete login after email approval
exports.completeApprovedLogin = async (req, res, next) => {
  try {
    const { approvalToken } = req.body;

    if (!approvalToken || !/^[a-f0-9]{64}$/i.test(approvalToken)) {
      return res.status(400).json({
        success: false,
        message: "Invalid approval token.",
      });
    }

    // Atomically consume the approved request.
    const approval = await LoginApproval.findOneAndDelete({
      tokenHash: hashToken(approvalToken),
      status: "approved",
      expiresAt: { $gt: new Date() },
    });

    if (!approval) {
      return res.status(400).json({
        success: false,
        message: "Approval is invalid, expired, or already used.",
      });
    }

    const user = await User.findById(approval.user);

    if (!user || !user.isVerified) {
      return res.status(401).json({
        success: false,
        message: "User account is unavailable or unverified.",
      });
    }

    const sessionId = crypto.randomUUID();
    const accessToken = generateAccessToken(user, sessionId);
    const refreshToken = generateRefreshToken(user);

    await RefreshToken.deleteMany({
      user: user._id,
      deviceInfo: approval.deviceInfo,
    });

    await RefreshToken.create({
      user: user._id,
      token: refreshToken,
      sessionId,
      deviceInfo: approval.deviceInfo,
      ipAddress: approval.ipAddress,
      socketId: approval.socketId || "",
      expiresAt: new Date(
        Date.now() +
          Number(process.env.REFRESH_TOKEN_EXPIRE_DAYS || 7) *
            24 *
            60 *
            60 *
            1000,
      ),
    });

    // Create or update the trusted device only when explicitly selected.
    let rawDeviceToken = null;
    const trustedDeviceCookieName = getTrustedDeviceCookieName(user._id);

    if (approval.rememberDevice === true) {
      rawDeviceToken = crypto.randomBytes(32).toString("hex");

      await TrustedDevice.findOneAndUpdate(
        {
          user: user._id,
          deviceInfo: approval.deviceInfo,
        },
        {
          $set: {
            deviceTokenHash: hashToken(rawDeviceToken),
            ipAddress: approval.ipAddress,
            lastUsedAt: new Date(),
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          },
          $setOnInsert: {
            user: user._id,
            deviceInfo: approval.deviceInfo,
          },
        },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true,
        },
      );
    }

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    if (rawDeviceToken) {
      res.cookie(trustedDeviceCookieName, rawDeviceToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 30 * 24 * 60 * 60 * 1000,
      });
    } else {
      res.clearCookie(trustedDeviceCookieName, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      });
    }

    // Record successful login after email approval
    await logSecurityEvent({
      userId: user._id,
      eventType: "login_success",
      severity: "Info",
      title: "Successful Login",
      description:
        "A new device login was successfully completed after email approval.",
      deviceInfo: approval.deviceInfo,
      ipAddress: approval.ipAddress,
      metadata: {
        loginMethod: approval.loginMethod || "password",
        deviceApproval: true,
        rememberDevice: approval.rememberDevice === true,
      },
    });

    const userResponse = user.toObject();

    delete userResponse.password;
    delete userResponse.twoFactorAuth;

    return res.status(200).json({
      success: true,
      accessToken,
      refreshToken,
      expiresIn: process.env.ACCESS_TOKEN_EXPIRE,
      user: {
        ...userResponse,
        loginMethod: approval.loginMethod || "password",
      },
      message: "Login approved and completed successfully.",
    });
  } catch (error) {
    console.error("COMPLETE APPROVED LOGIN ERROR:", error);
    next(error);
  }
};
