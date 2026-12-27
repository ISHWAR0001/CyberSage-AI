
const mongoose = require("mongoose");
const SecurityScan = require("../models/SecurityScan");

exports.getReports = async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const skip = (page - 1) * limit;

    const filter = {
      user: req.user.id,
    };

    if (req.query.search) {
      filter.targetUrl = {
        $regex: req.query.search.slice(0, 200),
        $options: "i",
      };
    }

    if (req.query.severity) {
      filter["findings.severity"] = req.query.severity;
    }

    const [reports, total, summary] = await Promise.all([
      SecurityScan.find(filter)
        .select("targetUrl status scanType riskScore findings scannedAt")
        .sort({ scannedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      SecurityScan.countDocuments(filter),

      SecurityScan.aggregate([
        { $match: { user: new mongoose.Types.ObjectId(req.user.id) } },
        {
          $group: {
            _id: null,
            totalScans: { $sum: 1 },
            averageRiskScore: { $avg: "$riskScore" },
            critical: {
              $sum: {
                $size: {
                  $filter: {
                    input: "$findings",
                    as: "f",
                    cond: { $eq: ["$$f.severity", "Critical"] },
                  },
                },
              },
            },
            high: {
              $sum: {
                $size: {
                  $filter: {
                    input: "$findings",
                    as: "f",
                    cond: { $eq: ["$$f.severity", "High"] },
                  },
                },
              },
            },
            medium: {
              $sum: {
                $size: {
                  $filter: {
                    input: "$findings",
                    as: "f",
                    cond: { $eq: ["$$f.severity", "Medium"] },
                  },
                },
              },
            },
          },
        },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        reports,
        summary: summary[0] || {
          totalScans: 0,
          averageRiskScore: 0,
          critical: 0,
          high: 0,
          medium: 0,
        },
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getReportById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report ID.",
      });
    }

    const report = await SecurityScan.findOne({
      _id: id,
      user: req.user.id,
    }).lean();

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: { report },
    });
  } catch (error) {
    next(error);
  }
};