const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { scannerLimiter } = require("../middleware/rateLimiter");
const { startScan } = require("../controllers/scannerController");

router.post("/scan", protect, scannerLimiter, startScan);

module.exports = router;