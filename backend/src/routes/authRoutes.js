const express = require("express");
const router = express.Router();

const {
  register,
  login,
  profile,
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
  logoutDevice,
} = require("../controllers/authController");

const authorize = require("../middleware/authorize");
const { protect } = require("../middleware/authMiddleware");

const {
  loginLimiter,
  forgotPasswordLimiter,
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
  validate(changePasswordSchema),
  changePassword,
);
router.post("/resend-verification", resendVerificationEmail);
router.get("/my-devices", protect, getMyDevices);
router.post("/google-login", googleLogin);

router.delete("/device/:deviceId", protect, logoutDevice);

// Admin routes
router.get("/admin/dashboard", protect, authorize("admin"), adminDashboard);
router.post("/blog/create", protect, authorize("admin", "analyst"), getReports);
router.get("/profile", protect, profile);

// Apply rate limiters to specific routes
router.post("/login", loginLimiter, validate(loginSchema), login);
router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  validate(forgotPasswordSchema),
  forgotPassword,
);

module.exports = router;
