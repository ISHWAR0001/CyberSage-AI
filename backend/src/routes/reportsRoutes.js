const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const {
  getReports,
  getReportById,
} = require("../controllers/reportsController");

router.get("/scans", protect, getReports);
router.get("/scans/:id", protect, getReportById);

module.exports = router;