const express = require("express");
const router = express.Router();
const {
  approveLoginRequest,
  rejectLoginRequest,
  getLoginApprovalStatus,
  getTrustedDevices,
  revokeTrustedDevice,
  completeApprovedLogin,
} = require("../controllers/trustedDeviceController");
const { protect } = require("../middleware/authMiddleware");

// Public approval actions.
router.post("/approve/:token", approveLoginRequest);
router.post("/reject/:token", rejectLoginRequest);
router.post("/approval-status", getLoginApprovalStatus);

// Authenticated device management.
router.get("/", protect, getTrustedDevices);
router.delete("/:deviceId", protect, revokeTrustedDevice);

router.post("/complete-login", completeApprovedLogin);

module.exports = router;