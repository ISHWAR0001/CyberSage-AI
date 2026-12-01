const jwt = require("jsonwebtoken");
const RefreshToken = require("../models/RefreshToken");

exports.protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "No valid token provided",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_ACCESS_SECRET
    );

    if (!decoded.id || !decoded.sid) {
      return res.status(401).json({
        success: false,
        message: "Invalid session. Please log in again.",
      });
    }

    const activeSession = await RefreshToken.findOne({
      user: decoded.id,
      sessionId: decoded.sid,
    }).select("_id");

    if (!activeSession) {
      return res.status(401).json({
        success: false,
        message: "Session revoked. Please log in again.",
      });
    }

    req.user = decoded;
    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};