const User = require("../models/User");
const SecurityEvent = require("../models/SecurityEvent");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const RefreshToken = require("../models/RefreshToken");
const crypto = require("crypto");
const sendEmail = require("../services/emailService");
const UAParser = require("ua-parser-js");
const AppError = require("../utils/AppError");
const speakeasy = require("speakeasy");
const TrustedDevice = require("../models/TrustedDevice");
const { createLoginApproval } = require("./trustedDeviceController");
const {
  verificationEmail,
  passwordResetEmail,
} = require("../services/emailTemplates");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../services/tokenService");
const { OAuth2Client } = require("google-auth-library");
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const verifyGoogleAccount = async (credential, expectedEmail) => {
  if (!credential) {
    throw new Error("Google verification credential is missing.");
  }

  if (!expectedEmail) {
    throw new Error("Logged-in user's email is missing.");
  }

  let ticket;

  try {
    ticket = await Promise.race([
      googleClient.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      }),
      new Promise((_, reject) =>
        setTimeout(
          () =>
            reject(
              new Error("Google verification timed out. Please try again."),
            ),
          15000,
        ),
      ),
    ]);
  } catch (error) {
    throw new Error(
      error.message === "Google verification timed out. Please try again."
        ? error.message
        : "Google verification failed. Please try again.",
    );
  }

  const payload = ticket.getPayload();

  if (
    !payload?.email_verified ||
    !payload.email ||
    payload.email.toLowerCase() !== expectedEmail.toLowerCase()
  ) {
    throw new Error("Google account does not match the logged-in user.");
  }

  return payload;
};

const getDeviceDetails = (req) => {
  const parser = new UAParser(req.headers["user-agent"]);

  const browser = parser.getBrowser().name || "Unknown Browser";
  const os = parser.getOS().name || "Unknown OS";

  return {
    deviceInfo: `${browser} on ${os}`,
    ipAddress:
      req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
      req.socket.remoteAddress ||
      "",
  };
};

const logSecurityEvent = async ({
  userId,
  eventType,
  severity,
  title,
  description,
  req,
  metadata = {},
}) => {
  try {
    const { deviceInfo, ipAddress } = getDeviceDetails(req);

    await SecurityEvent.create({
      user: userId,
      eventType,
      severity,
      title,
      description,
      deviceInfo,
      ipAddress,
      metadata,
      occurredAt: new Date(),
    });
  } catch (error) {
    console.error("Security event logging failed:", error.message);
  }
};

const hashDeviceToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const getTrustedDeviceCookieName = (userId) => `trustedDevice_${userId}`;

// Check whether this browser has a valid trusted-device cookie.
const findTrustedDevice = async (userId, req) => {
  const cookieName = getTrustedDeviceCookieName(userId);
  const token = req.cookies?.[cookieName];

  if (!token) return null;

  const device = await TrustedDevice.findOne({
    user: userId,
    deviceTokenHash: hashDeviceToken(token),
    expiresAt: { $gt: new Date() },
  });

  return device;
};

// Create a session after all required authentication checks succeed.
const createAuthenticatedSession = async (
  user,
  req,
  res,
  socketId,
  loginMethod,
  rememberDevice = false,
) => {
  const { deviceInfo, ipAddress } = getDeviceDetails(req);

  const sessionId = crypto.randomUUID();
  const accessToken = generateAccessToken(user, sessionId);
  const refreshToken = generateRefreshToken(user);

  await RefreshToken.deleteMany({
    user: user._id,
    deviceInfo,
  });

  await RefreshToken.create({
    user: user._id,
    token: refreshToken,
    sessionId,
    deviceInfo,
    ipAddress,
    socketId: socketId || "",
    expiresAt: new Date(
      Date.now() +
        Number(process.env.REFRESH_TOKEN_EXPIRE_DAYS || 7) *
          24 *
          60 *
          60 *
          1000,
    ),
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  // Remember this browser only after successful authentication
  // and, where required, email approval.
  if (rememberDevice) {
    const rawDeviceToken = crypto.randomBytes(32).toString("hex");

    const cookieName = getTrustedDeviceCookieName(user._id);
    const oldToken = req.cookies?.[cookieName];

    if (oldToken) {
      await TrustedDevice.deleteOne({
        user: user._id,
        deviceTokenHash: hashDeviceToken(oldToken),
      });
    }

    await TrustedDevice.create({
      user: user._id,
      deviceTokenHash: hashDeviceToken(rawDeviceToken),
      deviceInfo,
      ipAddress,
      lastUsedAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });

    res.cookie(cookieName, rawDeviceToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });
  }

  const userResponse = user.toObject();

  delete userResponse.password;
  delete userResponse.twoFactorAuth;

  return {
    success: true,
    accessToken,
    refreshToken,
    expiresIn: process.env.ACCESS_TOKEN_EXPIRE,
    user: {
      ...userResponse,
      loginMethod,
    },
  };
};

//Register

exports.register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      dateOfBirth,
      professionalRole,
      otherProfessionalRole,
    } = req.body;

    // Validate required fields
    if (
      !name?.trim() ||
      !email?.trim() ||
      !password ||
      !dateOfBirth ||
      !professionalRole
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    // Validate name
    if (name.trim().length < 2 || name.trim().length > 80) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 80 characters.",
      });
    }

    // Validate email
    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    // Validate password
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long.",
      });
    }

    // Validate date of birth
    const parsedDateOfBirth = new Date(dateOfBirth);

    if (Number.isNaN(parsedDateOfBirth.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid date of birth.",
      });
    }

    if (parsedDateOfBirth >= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Date of birth must be in the past.",
      });
    }

    // Validate professional role
    const allowedProfessionalRoles = [
      "Student",
      "Developer",
      "Security Analyst",
      "Penetration Tester",
      "Security Researcher",
      "IT Professional",
      "Other",
    ];

    if (!allowedProfessionalRoles.includes(professionalRole)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid professional role.",
      });
    }

    // Validate other professional role if "Other" is selected

    if (professionalRole === "Other" && !otherProfessionalRole?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please specify your profession.",
      });
    }

    // Check existing user
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return next(new AppError("User already exists", 400));
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      dateOfBirth: parsedDateOfBirth,
      professionalRole,
      otherProfessionalRole:
        professionalRole === "Other" ? otherProfessionalRole.trim() : "",
    });

    // Generate email verification token
    const verificationToken = crypto.randomBytes(32).toString("hex");

    user.verificationToken = verificationToken;
    user.verificationTokenExpiry = Date.now() + 24 * 60 * 60 * 1000;

    await user.save();

    // Send verification email
    const verificationUrl = `${process.env.CLIENT_URL}/verify-email/${verificationToken}`;

    await sendEmail({
      email: user.email,
      subject: "Verify Your CyberSage AI Account",
      html: verificationEmail(user.name, verificationUrl),
    });

    const userResponse = user.toObject();
    delete userResponse.password;
    delete userResponse.verificationToken;
    delete userResponse.verificationTokenExpiry;

    return res.status(201).json({
      success: true,
      message: "User registered successfully. Please verify your email.",
      user: userResponse,
    });
  } catch (error) {
    next(error);
  }
};

// Login

exports.login = async (req, res, next) => {
  try {
    const { email, password, socketId } = req.body;

    const user = await User.findOne({ email }).select("+password");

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

      // Record every failed login attempt
      await logSecurityEvent({
        userId: user._id,
        eventType: "login_failed",
        severity: "Medium",
        title: "Failed Login Attempt",
        description: `A failed password login attempt was detected. Attempt ${user.failedLoginAttempts} of 5.`,
        req,
        metadata: {
          failedAttempts: user.failedLoginAttempts,
          loginMethod: "password",
        },
      });

      if (user.failedLoginAttempts >= 5) {
        user.lockUntil = Date.now() + 15 * 60 * 1000;

        // Record account lock separately
        await logSecurityEvent({
          userId: user._id,
          eventType: "account_locked",
          severity: "High",
          title: "Account Temporarily Locked",
          description:
            "The account was locked for 15 minutes after five failed login attempts.",
          req,
          metadata: {
            failedAttempts: user.failedLoginAttempts,
            lockDurationMinutes: 15,
          },
        });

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

    // Step 1: Check whether 2FA is enabled.
    // Trusted-device verification will happen after successful 2FA.
    if (user.twoFactorAuth?.enabled) {
      const challengeToken = jwt.sign(
        {
          id: user._id,
          socketId: socketId || null,
          type: "2fa-login",
        },
        process.env.JWT_2FA_SECRET,
        { expiresIn: "5m" },
      );

      return res.status(200).json({
        success: true,
        requiresTwoFactor: true,
        challengeToken,
        message: "Enter your authenticator code to complete login.",
      });
    }

    // Step 2: Check trusted-device status.
    const { deviceInfo, ipAddress } = getDeviceDetails(req);

    const trustedDevice = await findTrustedDevice(user._id, req);

    if (!trustedDevice) {
      const approval = await createLoginApproval({
        user,
        deviceInfo,
        ipAddress,
        socketId,
      });

      return res.status(200).json({
        success: true,
        requiresDeviceApproval: true,
        approvalToken: approval.approvalToken,
        message:
          "A login approval link has been sent to your registered email address.",
      });
    }

    // Step 3: Update trusted-device activity.
    trustedDevice.lastUsedAt = new Date();
    trustedDevice.ipAddress = ipAddress;
    await trustedDevice.save();

    // Step 4: Create session only after authentication checks.
    const sessionResponse = await createAuthenticatedSession(
      user,
      req,
      res,
      socketId,
      "password",
      false,
    );

    await logSecurityEvent({
      userId: user._id,
      eventType: "login_success",
      severity: "Info",
      title: "Successful Login",
      description:
        "A successful password login was completed on a trusted device.",
      req,
      metadata: {
        loginMethod: "password",
        trustedDevice: true,
      },
    });
    return res.status(200).json(sessionResponse);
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

// Update Profile

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, dateOfBirth, professionalRole, otherProfessionalRole } =
      req.body;

    // Validate required fields
    if (!name?.trim() || !dateOfBirth || !professionalRole) {
      return res.status(400).json({
        success: false,
        message: "Name, date of birth and professional role are required.",
      });
    }

    // Validate name
    if (name.trim().length < 2 || name.trim().length > 80) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 80 characters.",
      });
    }

    // Validate date of birth
    const parsedDateOfBirth = new Date(dateOfBirth);

    if (Number.isNaN(parsedDateOfBirth.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid date of birth.",
      });
    }

    if (parsedDateOfBirth >= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Date of birth must be in the past.",
      });
    }

    // Validate professional role
    const allowedProfessionalRoles = [
      "Student",
      "Developer",
      "Security Analyst",
      "Penetration Tester",
      "Security Researcher",
      "IT Professional",
      "Other",
    ];

    if (professionalRole === "Other" && !otherProfessionalRole?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please specify your profession.",
      });
    }

    if (!allowedProfessionalRoles.includes(professionalRole)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid professional role.",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Update permitted profile fields
    user.name = name.trim();
    user.dateOfBirth = parsedDateOfBirth;
    user.professionalRole = professionalRole;
    user.otherProfessionalRole =
      professionalRole === "Other" ? otherProfessionalRole.trim() : "";
    await user.save();

    const userResponse = user.toObject();

    delete userResponse.password;
    delete userResponse.verificationToken;
    delete userResponse.verificationTokenExpiry;
    delete userResponse.resetPasswordToken;
    delete userResponse.resetPasswordExpiry;
    delete userResponse.twoFactorAuth;

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: userResponse,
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
      sessionId: storedToken.sessionId,
      deviceInfo: storedToken.deviceInfo,
      ipAddress: storedToken.ipAddress,
      socketId: storedToken.socketId,
      expiresAt: new Date(
        Date.now() +
          process.env.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60 * 1000,
      ),
    });

    const newAccessToken = generateAccessToken(user, storedToken.sessionId);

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
      html: passwordResetEmail(resetUrl),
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

    await TrustedDevice.deleteMany({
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

    await TrustedDevice.deleteMany({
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
      html: verificationEmail(user.name, verificationUrl),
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

    if (!credential) {
      return res.status(400).json({
        success: false,
        message: "Google credential is required.",
      });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { sub, email, name, picture, email_verified } = payload;

    if (!email_verified) {
      return next(new AppError("Google email not verified", 400));
    }

    const normalizedEmail = email.toLowerCase();

    let user = await User.findOne({ email: normalizedEmail });

    // New Google user: collect profile details before account creation
    if (!user) {
      const onboardingToken = jwt.sign(
        {
          googleId: sub,
          email: normalizedEmail,
          name,
          picture,
          type: "google-registration",
        },
        process.env.JWT_2FA_SECRET,
        { expiresIn: "10m" },
      );

      return res.status(200).json({
        success: true,
        requiresProfileCompletion: true,
        onboardingToken,
        message: "Please complete your profile to create your account.",
      });
    }

    // Link Google to an existing local account
    if (!user.googleId) {
      user.googleId = sub;
      user.authProvider = "google";

      if (!user.avatar) {
        user.avatar = picture;
      }

      user.isVerified = true;
      await user.save();
    }

    // Step 1: Check 2FA
    if (user.twoFactorAuth?.enabled) {
      const challengeToken = jwt.sign(
        {
          id: user._id,
          socketId: socketId || null,
          type: "2fa-login",
          loginMethod: "google",
        },
        process.env.JWT_2FA_SECRET,
        { expiresIn: "5m" },
      );

      return res.status(200).json({
        success: true,
        requiresTwoFactor: true,
        challengeToken,
        message: "Enter your authenticator code to complete login.",
      });
    }

    // Step 2: Check trusted device
    const { deviceInfo, ipAddress } = getDeviceDetails(req);

    const trustedDevice = await findTrustedDevice(user._id, req);

    if (!trustedDevice) {
      const approval = await createLoginApproval({
        user,
        deviceInfo,
        ipAddress,
        socketId,
        loginMethod: "google",
      });

      return res.status(200).json({
        success: true,
        requiresDeviceApproval: true,
        approvalToken: approval.approvalToken,
        message:
          "A login approval link has been sent to your registered email address.",
      });
    }

    // Step 3: Update trusted-device activity
    trustedDevice.lastUsedAt = new Date();
    trustedDevice.ipAddress = ipAddress;
    await trustedDevice.save();

    // Step 4: Create authenticated session
    const sessionResponse = await createAuthenticatedSession(
      user,
      req,
      res,
      socketId,
      "google",
      false,
    );

    await logSecurityEvent({
      userId: user._id,
      eventType: "login_success",
      severity: "Info",
      title: "Successful Login",
      description:
        "A successful Google login was completed on a trusted device.",
      req,
      metadata: {
        loginMethod: "google",
        trustedDevice: true,
      },
    });
    return res.status(200).json(sessionResponse);
  } catch (error) {
    next(error);
  }
};

exports.completeGoogleRegistration = async (req, res, next) => {
  try {
    const {
      onboardingToken,
      dateOfBirth,
      professionalRole,
      otherProfessionalRole,
      socketId,
    } = req.body;

    if (!onboardingToken || !dateOfBirth || !professionalRole) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    // Verify temporary Google onboarding token
    let decoded;

    try {
      decoded = jwt.verify(onboardingToken, process.env.JWT_2FA_SECRET);
    } catch {
      return res.status(401).json({
        success: false,
        message: "Registration session expired. Please try Google login again.",
      });
    }

    if (decoded.type !== "google-registration") {
      return res.status(401).json({
        success: false,
        message: "Invalid registration session.",
      });
    }

    // Validate date of birth
    const parsedDateOfBirth = new Date(dateOfBirth);

    if (
      Number.isNaN(parsedDateOfBirth.getTime()) ||
      parsedDateOfBirth >= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid date of birth.",
      });
    }

    // Validate professional role
    const allowedProfessionalRoles = [
      "Student",
      "Developer",
      "Security Analyst",
      "Penetration Tester",
      "Security Researcher",
      "IT Professional",
      "Other",
    ];

    if (professionalRole === "Other" && !otherProfessionalRole?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please specify your profession.",
      });
    }

    if (!allowedProfessionalRoles.includes(professionalRole)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid professional role.",
      });
    }

    // Prevent duplicate account creation
    const existingUser = await User.findOne({ email: decoded.email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists. Please sign in.",
      });
    }

    // Create Google user
    const user = await User.create({
      name: decoded.name,
      email: decoded.email,
      googleId: decoded.googleId,
      authProvider: "google",
      avatar: decoded.picture || "",
      isVerified: true,
      dateOfBirth: parsedDateOfBirth,
      professionalRole,
      otherProfessionalRole:
        professionalRole === "Other" ? otherProfessionalRole.trim() : "",
    });

    // Continue through trusted-device approval
    const { deviceInfo, ipAddress } = getDeviceDetails(req);

    const approval = await createLoginApproval({
      user,
      deviceInfo,
      ipAddress,
      socketId,
      loginMethod: "google",
    });

    return res.status(201).json({
      success: true,
      requiresDeviceApproval: true,
      approvalToken: approval.approvalToken,
      message:
        "Account created successfully. Please approve this device using the email sent to your registered address.",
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

// Logout All Devices

exports.logoutAllDevices = async (req, res, next) => {
  try {
    const { password, credential } = req.body;

    if (!password && !credential) {
      return res.status(400).json({
        success: false,
        message: "Enter your password or verify with Google.",
      });
    }

    const user = await User.findById(req.user.id).select(
      "email authProvider +password",
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (credential) {
      try {
        await verifyGoogleAccount(credential, user.email);
      } catch (error) {
        return res.status(401).json({
          success: false,
          message:
            error.message || "Google verification failed. Please try again.",
        });
      }
    } else {
      if (!user.password) {
        return res.status(400).json({
          success: false,
          message: "Password confirmation is unavailable for this account.",
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: "Incorrect password. No devices were logged out.",
        });
      }
    }

    const sessions = await RefreshToken.find({
      user: user._id,
    }).select("socketId");

    await RefreshToken.deleteMany({
      user: user._id,
    });

    if (global.io) {
      for (const session of sessions) {
        if (session.socketId) {
          global.io.to(session.socketId).emit("forceLogout", {
            message: "You have been logged out from all devices.",
          });
        }
      }
    }

    res.clearCookie("refreshToken");

    return res.status(200).json({
      success: true,
      message: "All devices logged out successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// Logout Specific Device

exports.logoutDevice = async (req, res, next) => {
  try {
    const { password, credential } = req.body;

    if (!password && !credential) {
      return res.status(400).json({
        success: false,
        message: "Password or Google verification is required.",
      });
    }

    const user = await User.findById(req.user.id).select(
      "email authProvider +password",
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (credential) {
      try {
        await verifyGoogleAccount(credential, user.email);
      } catch (error) {
        return res.status(401).json({
          success: false,
          message:
            error.message || "Google verification failed. Please try again.",
        });
      }
    } else {
      if (!user.password) {
        return res.status(400).json({
          success: false,
          message: "Password confirmation is unavailable for this account.",
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: "Incorrect password. No devices were logged out.",
        });
      }
    }

    const deviceBeforeDelete = await RefreshToken.findOne({
      _id: req.params.deviceId,
    });

    const device = await RefreshToken.findOneAndDelete({
      _id: req.params.deviceId,
      user: user._id,
    });

    if (!device) {
      return res.status(404).json({
        success: false,
        message: "Device not found.",
      });
    }

    const currentRefreshToken = req.cookies?.refreshToken;
    const isCurrentDevice =
      !!currentRefreshToken && device.token === currentRefreshToken;

    if (global.io && device.socketId) {
      global.io.to(device.socketId).emit("forceLogout", {
        message: "This device has been logged out.",
      });
    }

    if (isCurrentDevice) {
      res.clearCookie("refreshToken");
    }

    return res.status(200).json({
      success: true,
      message: "Device logged out successfully.",
      isCurrentDevice,
    });
  } catch (error) {
    next(error);
  }
};

// Request Email Change
exports.requestEmailChange = async (req, res, next) => {
  try {
    const newEmail = req.body.email?.trim().toLowerCase();

    if (!newEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (newEmail === user.email.toLowerCase()) {
      return res.status(400).json({
        success: false,
        message: "This is already your current email address.",
      });
    }

    const existingUser = await User.findOne({ email: newEmail });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This email address is already registered.",
      });
    }

    const rawToken = crypto.randomBytes(32).toString("hex");

    const hashedToken = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    user.pendingEmail = newEmail;
    user.emailChangeTokenHash = hashedToken;
    user.emailChangeTokenExpiry = Date.now() + 15 * 60 * 1000;

    await user.save();

    const frontendUrl = process.env.FRONTEND_URL;

    if (!frontendUrl) {
      user.pendingEmail = null;
      user.emailChangeTokenHash = null;
      user.emailChangeTokenExpiry = null;
      await user.save();

      return res.status(500).json({
        success: false,
        message: "Frontend URL is not configured.",
      });
    }

    const verificationUrl = `${frontendUrl.replace(/\/$/, "")}/verify-email-change/${rawToken}`;

    try {
      await sendEmail({
        email: newEmail,
        subject: "Verify Your New CyberSage AI Email",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
            <h2>Verify Your New Email Address</h2>
            <p>You requested to change your CyberSage AI account email.</p>
            <p>Click the button below to verify your new email address.</p>
            <a href="${verificationUrl}"
               style="display:inline-block;padding:12px 20px;background:#0891b2;color:white;text-decoration:none;border-radius:6px;">
              Verify New Email
            </a>
            <p>This link expires in 15 minutes.</p>
            <p>If you did not request this change, you can ignore this email.</p>
          </div>
        `,
      });
    } catch (emailError) {
      user.pendingEmail = null;
      user.emailChangeTokenHash = null;
      user.emailChangeTokenExpiry = null;
      await user.save();
      throw emailError;
    }

    return res.status(200).json({
      success: true,
      message: "Verification link sent to your new email address.",
    });
  } catch (error) {
    next(error);
  }
};

// Verify Email Change
exports.verifyEmailChange = async (req, res, next) => {
  try {
    const { token } = req.params;

    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification link.",
      });
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      emailChangeTokenHash: hashedToken,
    }).select("+emailChangeTokenHash");

    if (!user || !user.pendingEmail) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired verification link.",
      });
    }

    if (
      !user.emailChangeTokenExpiry ||
      user.emailChangeTokenExpiry.getTime() < Date.now()
    ) {
      return res.status(400).json({
        success: false,
        message: "Verification link has expired. Please request a new one.",
      });
    }

    const existingUser = await User.findOne({
      email: user.pendingEmail,
      _id: { $ne: user._id },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This email address is already registered.",
      });
    }

    user.email = user.pendingEmail;
    user.pendingEmail = null;
    user.emailChangeTokenHash = null;
    user.emailChangeTokenExpiry = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Your email address has been updated successfully.",
      email: user.email,
    });
  } catch (error) {
    next(error);
  }
};

// Complete Login After 2FA Verification
exports.verifyTwoFactorLogin = async (req, res, next) => {
  try {
    const { challengeToken, token } = req.body;

    if (!challengeToken || !/^\d{6}$/.test(String(token || ""))) {
      return res.status(400).json({
        success: false,
        message: "Challenge token and valid 6-digit OTP are required.",
      });
    }

    // Verify temporary login challenge
    let decoded;

    try {
      decoded = jwt.verify(challengeToken, process.env.JWT_2FA_SECRET);
    } catch {
      return res.status(401).json({
        success: false,
        message: "Login challenge is invalid or expired. Please login again.",
      });
    }

    if (decoded.type !== "2fa-login") {
      return res.status(401).json({
        success: false,
        message: "Invalid login challenge.",
      });
    }

    const loginMethod = decoded.loginMethod || "password";

    const user = await User.findById(decoded.id).select(
      "+twoFactorAuth.secret",
    );

    if (!user || !user.twoFactorAuth?.enabled || !user.twoFactorAuth.secret) {
      return res.status(401).json({
        success: false,
        message: "Two-factor authentication is unavailable.",
      });
    }

    // Verify authenticator OTP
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

    // Step 1: Get current device information
    const { deviceInfo, ipAddress } = getDeviceDetails(req);

    // Step 2: Check whether this browser is trusted
    const trustedDevice = await findTrustedDevice(user._id, req);

    if (!trustedDevice) {
      // Step 3: Request email approval for a new device
      const approval = await createLoginApproval({
        user,
        deviceInfo,
        ipAddress,
        socketId: decoded.socketId || "",
        loginMethod,
      });

      return res.status(200).json({
        success: true,
        requiresDeviceApproval: true,
        approvalToken: approval.approvalToken,
        message:
          "Authenticator verified. A login approval link has been sent to your registered email.",
      });
    }

    // Step 4: Update trusted-device activity
    trustedDevice.lastUsedAt = new Date();
    trustedDevice.ipAddress = ipAddress;
    await trustedDevice.save();

    // Step 5: Create session after both checks succeed
    const sessionResponse = await createAuthenticatedSession(
      user,
      req,
      res,
      decoded.socketId || "",
      loginMethod,
      false,
    );

    await logSecurityEvent({
      userId: user._id,
      eventType: "login_success",
      severity: "Info",
      title: "Successful Login",
      description:
        "A successful login was completed after two-factor authentication.",
      req,
      metadata: {
        loginMethod,
        twoFactorVerified: true,
        trustedDevice: true,
      },
    });
    return res.status(200).json(sessionResponse);
  } catch (error) {
    next(error);
  }
};
