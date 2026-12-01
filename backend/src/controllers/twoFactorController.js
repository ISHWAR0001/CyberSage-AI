const User = require("../models/User");
const bcrypt = require("bcryptjs");
const speakeasy = require("speakeasy");
const QRCode = require("qrcode");

// 1. Generate Authenticator Setup QR Code
exports.setupTwoFactor = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select(
      "+twoFactorAuth.secret +twoFactorAuth.pendingSecret"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.twoFactorAuth?.enabled) {
      return res.status(400).json({
        success: false,
        message: "Two-factor authentication is already enabled.",
      });
    }

    const secret = speakeasy.generateSecret({
      name: `CyberSage AI (${user.email})`,
      issuer: "CyberSage AI",
      length: 20,
    });

    user.twoFactorAuth.pendingSecret = secret.base32;
    await user.save();

    const qrCode = await QRCode.toDataURL(secret.otpauth_url);

    return res.status(200).json({
      success: true,
      message: "Scan this QR code using your authenticator app.",
      qrCode,
      manualEntryKey: secret.base32,
    });
  } catch (error) {
    next(error);
  }
};

// 2. Verify OTP and Enable 2FA
exports.verifyTwoFactorSetup = async (req, res, next) => {
  try {
    const { token } = req.body;

    if (!/^\d{6}$/.test(String(token || ""))) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 6-digit authenticator code.",
      });
    }

    const user = await User.findById(req.user.id).select(
      "+twoFactorAuth.pendingSecret +twoFactorAuth.secret"
    );

    if (!user || !user.twoFactorAuth?.pendingSecret) {
      return res.status(400).json({
        success: false,
        message: "Please start the authenticator setup first.",
      });
    }

    const verified = speakeasy.totp.verify({
      secret: user.twoFactorAuth.pendingSecret,
      encoding: "base32",
      token: String(token),
      window: 1,
    });

    if (!verified) {
      return res.status(400).json({
        success: false,
        message: "Invalid authenticator code.",
      });
    }

    user.twoFactorAuth.secret = user.twoFactorAuth.pendingSecret;
    user.twoFactorAuth.pendingSecret = null;
    user.twoFactorAuth.enabled = true;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Two-factor authentication enabled successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// 3. Disable 2FA
exports.disableTwoFactor = async (req, res, next) => {
  try {
    const { password, token } = req.body;

    if (!password || !token) {
      return res.status(400).json({
        success: false,
        message: "Password and authenticator code are required.",
      });
    }

    if (!/^\d{6}$/.test(String(token))) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 6-digit authenticator code.",
      });
    }

    const user = await User.findById(req.user.id).select(
      "+password +twoFactorAuth.secret"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (!user.twoFactorAuth?.enabled || !user.twoFactorAuth.secret) {
      return res.status(400).json({
        success: false,
        message: "Two-factor authentication is not enabled.",
      });
    }

    if (!user.password) {
      return res.status(400).json({
        success: false,
        message: "Password verification is unavailable for this account.",
      });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Incorrect password.",
      });
    }

    const verified = speakeasy.totp.verify({
      secret: user.twoFactorAuth.secret,
      encoding: "base32",
      token: String(token),
      window: 1,
    });

    if (!verified) {
      return res.status(401).json({
        success: false,
        message: "Invalid authenticator code.",
      });
    }

    user.twoFactorAuth.enabled = false;
    user.twoFactorAuth.secret = null;
    user.twoFactorAuth.pendingSecret = null;
    user.twoFactorAuth.recoveryCodes = [];

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Two-factor authentication disabled successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// 4. Get 2FA Status
exports.getTwoFactorStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select(
      "twoFactorAuth.enabled"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      enabled: user.twoFactorAuth?.enabled || false,
    });
  } catch (error) {
    next(error);
  }
};