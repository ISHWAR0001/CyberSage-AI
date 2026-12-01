const express = require("express");
const router = express.Router();

const {
  register,
  login,
  profile,
  updateProfile,
  refreshToken,
  logout,
  verifyEmail,
  forgotPassword,
  resetPassword,
  changePassword,
  resendVerificationEmail,
  logoutAllDevices,
  adminDashboard,
  getReports,
  getMyDevices,
  googleLogin,
  completeGoogleRegistration,
  logoutDevice,
  requestEmailChange,
  verifyEmailChange,
} = require("../controllers/authController");

const authorize = require("../middleware/authorize");
const { protect } = require("../middleware/authMiddleware");

const {
  loginLimiter,
  forgotPasswordLimiter,
  changePasswordLimiter,
} = require("../middleware/rateLimiter");

// Validators

const validate = require("../middleware/validate");
const {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} = require("../validators/auth.validator");
const {
  setupTwoFactor,
  verifyTwoFactorSetup,
  disableTwoFactor,
  getTwoFactorStatus,
} = require("../controllers/twoFactorController");
const { verifyTwoFactorLogin } = require("../controllers/authController");

// Public routes
router.post("/register", validate(registerSchema), register);
router.post("/refresh-token", refreshToken);
router.post("/logout", logout);
router.post("/logout-all", protect, logoutAllDevices);
router.get("/verify-email/:token", verifyEmail);
router.post(
  "/reset-password/:token",
  validate(resetPasswordSchema),
  resetPassword,
);
router.put(
  "/change-password",
  protect,
  changePasswordLimiter,
  validate(changePasswordSchema),
  changePassword,
);
router.post("/resend-verification", resendVerificationEmail);
router.get("/my-devices", protect, getMyDevices);
router.post("/google-login", googleLogin);
router.post("/complete-google-registration", completeGoogleRegistration);

router.delete("/device/:deviceId", protect, logoutDevice);

// Admin routes
router.get("/admin/dashboard", protect, authorize("admin"), adminDashboard);
router.post("/blog/create", protect, authorize("admin", "analyst"), getReports);
router.get("/profile", protect, profile);
router.put("/update-profile", protect, updateProfile);
router.post("/request-email-change", protect, requestEmailChange);
router.get("/verify-email-change/:token", verifyEmailChange);

// Apply rate limiters to specific routes
router.post("/login", loginLimiter, validate(loginSchema), login);
router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  validate(forgotPasswordSchema),
  forgotPassword,
);

// Two-Factor Authentication
router.post("/2fa/setup", protect, setupTwoFactor);
router.post("/2fa/verify-setup", protect, verifyTwoFactorSetup);
router.post("/2fa/disable", protect, disableTwoFactor);
router.get("/2fa/status", protect, getTwoFactorStatus);
router.post("/2fa/verify-login", loginLimiter, verifyTwoFactorLogin);

module.exports = router;
