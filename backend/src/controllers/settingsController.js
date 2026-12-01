const User = require("../models/User");

// GET logged-in user's notification preferences
const getNotificationPreferences = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select(
      "notificationPreferences"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      notificationPreferences: user.notificationPreferences,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE logged-in user's notification preferences
const updateNotificationPreferences = async (req, res, next) => {
  try {
    const { email, security, inApp } = req.body;

    if (
      typeof email !== "boolean" ||
      typeof security !== "boolean" ||
      typeof inApp !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "All notification preferences must be true or false.",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        $set: {
          "notificationPreferences.email": email,
          "notificationPreferences.security": security,
          "notificationPreferences.inApp": inApp,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("notificationPreferences");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Notification preferences updated successfully.",
      notificationPreferences: user.notificationPreferences,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotificationPreferences,
  updateNotificationPreferences,
};