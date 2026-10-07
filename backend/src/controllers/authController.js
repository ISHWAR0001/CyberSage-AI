const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const RefreshToken = require("../models/RefreshToken");
const crypto = require("crypto");
const sendEmail = require("../services/emailService");
const UAParser = require("ua-parser-js");
const AppError = require("../utils/AppError");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../services/tokenService");
const { OAuth2Client } = require("google-auth-library");
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

//Register

exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return next(new AppError("User already exists", 400));
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    const verificationToken = crypto.randomBytes(32).toString("hex");

    user.verificationToken = verificationToken;

    user.verificationTokenExpiry = Date.now() + 24 * 60 * 60 * 1000;

    await user.save();

    const verificationUrl = `${process.env.CLIENT_URL}/verify-email/${verificationToken}`;

    await sendEmail({
      email: user.email,
      subject: "Verify Your CyberSage AI Account",
      html: `<h2>Welcome to CyberSage AI</h2><a href="${verificationUrl}">Verify Email</a>`,
    });

    const userResponse = user.toObject();
    delete userResponse.password;

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: userResponse,
    });
  } catch (error) {
    next(error);
  }
};

//Login

exports.login = async (req, res, next) => {
  try {
    const { email, password, socketId } = req.body;

    const user = await User.findOne({ email }).select("+password");

    console.log("BODY =", req.body);
    console.log("SOCKET ID RECEIVED =", req.body.socketId);

    if (!user) {
      return next(new AppError("User not found", 404));
    }

    if (user.lockUntil && user.lockUntil > Date.now()) {
      return res.status(403).json({
        success: false,
        message: "Account locked. Try again after 15 minutes",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      user.failedLoginAttempts += 1;

      if (user.failedLoginAttempts >= 5) {
        user.lockUntil = Date.now() + 15 * 60 * 1000;

        await user.save();

        await sendEmail({
          email: user.email,
          subject: "CyberSage AI Security Alert",
          html: `
      <h2>Account Locked</h2>
      <p>Your account has been temporarily locked because of multiple failed login attempts.</p>

      <p>Lock Duration: 15 Minutes</p>

      <p>If this wasn't you, please reset your password immediately.</p>
    `,
        });

        return res.status(403).json({
          success: false,
          message:
            "Account locked for 15 minutes due to multiple failed login attempts",
        });
      }

      await user.save();

      return res.status(401).json({
        success: false,
        message: `Invalid credentials. ${
          5 - user.failedLoginAttempts
        } attempts remaining`,
      });
    }

    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    await user.save();

    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email first",
      });
    }

    const parser = new UAParser(req.headers["user-agent"]);

    const browser = parser.getBrowser().name || "Unknown Browser";

    const os = parser.getOS().name || "Unknown OS";

    const deviceInfo = `${browser} on ${os}`;

    console.log("DEVICE INFO:", deviceInfo);

    const ipAddress =
      req.headers["x-forwarded-for"] || req.socket.remoteAddress || "";

    await RefreshToken.deleteMany({
      user: user._id,
      deviceInfo,
    });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await RefreshToken.create({
      user: user._id,
      token: refreshToken,
      deviceInfo,
      ipAddress,
      socketId,
      expiresAt: new Date(
        Date.now() +
          process.env.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60 * 1000,
      ),
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    const userResponse = user.toObject();
    delete userResponse.password;

    return res.status(200).json({
      success: true,
      accessToken,
      refreshToken,
      expiresIn: process.env.ACCESS_TOKEN_EXPIRE,
      user: userResponse,
    });
  } catch (error) {
    next(error);
  }
};

//Profile

exports.profile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return next(new AppError("User not found", 404));
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

//refresh Token

exports.refreshToken = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token missing",
      });
    }

    const storedToken = await RefreshToken.findOne({
      token: refreshToken,
    });

    if (!storedToken) {
      return res.status(401).json({
        success: false,
        message: "Invalid refresh token",
      });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    await RefreshToken.findOneAndDelete({
      token: refreshToken,
    });

    const newRefreshToken = generateRefreshToken(user);

    await RefreshToken.create({
      user: user._id,
      token: newRefreshToken,
      deviceInfo: storedToken.deviceInfo,
      ipAddress: storedToken.ipAddress,
      expiresAt: new Date(
        Date.now() +
          process.env.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60 * 1000,
      ),
    });

    const newAccessToken = generateAccessToken(user);

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// Verify Email

exports.verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.params;

    const user = await User.findOne({
      verificationToken: token,
      verificationTokenExpiry: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired verification token",
      });
    }

    user.isVerified = true;
    user.verificationToken = null;
    user.verificationTokenExpiry = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Email verified successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Forgot Password

exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return next(new AppError("User not found", 404));
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    user.resetPasswordToken = resetToken;
    user.resetPasswordExpiry = Date.now() + 60 * 60 * 1000; // 1 hour

    await user.save();

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

    await sendEmail({
      email: user.email,
      subject: "Reset Your CyberSage AI Password",
      html: `
        <h2>Password Reset Request</h2>
        <p>Click below to reset your password:</p>
        <a href="${resetUrl}">Reset Password</a>
      `,
    });

    return res.status(200).json({
      success: true,
      message: "Password reset email sent",
    });
  } catch (error) {
    next(error);
  }
};

// Reset Password

exports.resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpiry: { $gt: Date.now() },
    }).select("+password");

    if (!user) {
      return next(new AppError("Invalid or expired token", 400));
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    user.password = hashedPassword;
    user.resetPasswordToken = null;
    user.resetPasswordExpiry = null;

    await user.save();

    await RefreshToken.deleteMany({
      user: user._id,
    });

    return res.status(200).json({
      success: true,
      message: "Password reset successful",
    });
  } catch (error) {
    next(error);
  }
};

// Change Password

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user.id).select("+password");

    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);

    await user.save();

    // Logout from all devices after password change

    await RefreshToken.deleteMany({
      user: user._id,
    });

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please login again.",
    });
  } catch (error) {
    next(error);
  }
};

// Resend Verification Email

exports.resendVerificationEmail = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return next(new AppError("User not found", 404));
    }

    if (user.isVerified) {
      return next(new AppError("Email already verified", 400));
    }

    const verificationToken = crypto.randomBytes(32).toString("hex");

    user.verificationToken = verificationToken;

    user.verificationTokenExpiry = Date.now() + 24 * 60 * 60 * 1000;

    await user.save();

    const verificationUrl = `http://localhost:5000/api/v1/auth/verify-email/${verificationToken}`;

    await sendEmail({
      email: user.email,
      subject: "Verify Your CyberSage AI Account",
      html: `
        <h2>Email Verification</h2>
        <p>Click below to verify your account:</p>
        <a href="${verificationUrl}">
          Verify Email
        </a>
      `,
    });

    return res.status(200).json({
      success: true,
      message: "Verification email sent successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Admin Dashboard

exports.adminDashboard = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: "Welcome Admin Dashboard",
    });
  } catch (error) {
    next(error);
  }
};

// Get Reports

exports.getReports = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: "Reports fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Get My Devices

exports.getMyDevices = async (req, res, next) => {
  try {
    const devices = await RefreshToken.find({
      user: req.user.id,
    })
      .select("-token")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: devices.length,
      devices,
    });
  } catch (error) {
    next(error);
  }
};

// Google Login

exports.googleLogin = async (req, res, next) => {
  try {
    const { credential, socketId } = req.body;

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    const { sub, email, name, picture, email_verified } = payload;

    if (!email_verified) {
      return next(new AppError("Google email not verified", 400));
    }

    let user = await User.findOne({ email });

    // Existing local account
    if (user && !user.googleId) {
      user.googleId = sub;
      user.authProvider = "google";

      if (!user.avatar) {
        user.avatar = picture;
      }

      user.isVerified = true;

      await user.save();
    }

    // New user
    if (!user) {
      user = await User.create({
        name,
        email,
        googleId: sub,
        authProvider: "google",
        avatar: picture,
        isVerified: true,
      });
    }

    const accessToken = generateAccessToken(user);

    const refreshToken = generateRefreshToken(user);

    const deviceInfo = req.headers["user-agent"] || "Unknown Device";

    const ipAddress =
      req.headers["x-forwarded-for"] || req.socket.remoteAddress || "";

    await RefreshToken.create({
      user: user._id,
      token: refreshToken,
      deviceInfo,
      ipAddress,
      socketId,
      expiresAt: new Date(
        Date.now() +
          process.env.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60 * 1000,
      ),
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      accessToken,
      refreshToken,
      user,
    });
  } catch (error) {
    next(error);
  }
};

//logout

exports.logout = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      await RefreshToken.findOneAndDelete({
        token: refreshToken,
      });
    }

    res.clearCookie("refreshToken");

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Logout from all devices

exports.logoutAllDevices = async (req, res, next) => {
  try {
    await RefreshToken.deleteMany({
      user: req.user.id,
    });

    res.clearCookie("refreshToken");

    return res.status(200).json({
      success: true,
      message: "Logged out from all devices successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Logout from a specific device

exports.logoutDevice = async (req, res, next) => {
  try {
    const device = await RefreshToken.findOneAndDelete({
      _id: req.params.deviceId,
      user: req.user.id,
    });

    if (!device) {
      return res.status(404).json({
        success: false,
        message: "Device not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Device logged out successfully",
    });
  } catch (error) {
    next(error);
  }
};
