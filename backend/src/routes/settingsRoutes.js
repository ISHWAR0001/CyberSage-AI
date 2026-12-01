const express = require("express");
const router = express.Router();

const {
  getNotificationPreferences,
  updateNotificationPreferences,
} = require("../controllers/settingsController");

const { protect } = require("../middleware/authMiddleware");

// Get notification preferences
router.get("/notifications", protect, getNotificationPreferences);

// Update notification preferences
router.put("/notifications", protect, updateNotificationPreferences);

module.exports = router;