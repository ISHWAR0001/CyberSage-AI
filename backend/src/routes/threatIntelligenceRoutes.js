const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const {
  analyzeIndicator,
} = require("../controllers/threatIntelligenceController");

router.post("/analyze", protect, analyzeIndicator);

module.exports = router;