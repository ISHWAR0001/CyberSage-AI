const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { getNews } = require("../controllers/newsController");
const { analyzeNews } = require("../controllers/newsAIController");

// Get latest news
router.get("/", protect, getNews);
router.post("/analyze", protect, analyzeNews);

module.exports = router;