const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { assistantLimiter } = require("../middleware/rateLimiter");
const { askAssistant } = require("../controllers/assistantController");

router.post("/ask", protect, assistantLimiter, askAssistant);

module.exports = router;