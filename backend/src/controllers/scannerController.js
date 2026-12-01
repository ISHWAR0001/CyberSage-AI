const SecurityScan = require("../models/SecurityScan");
const { scanWebsite } = require("../services/scannerService");

exports.startScan = async (req, res, next) => {
  try {
    const { targetUrl } = req.body;

    if (
      typeof targetUrl !== "string" ||
      !targetUrl.trim() ||
      targetUrl.length > 2048
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid target URL.",
      });
    }

    const result = await scanWebsite(targetUrl.trim());

    const scan = await SecurityScan.create({
      user: req.user.id,
      targetUrl: result.targetUrl,
      status: "completed",
      scanType: result.scanType,
      riskScore: result.riskScore,
      findings: result.findings,
    });

    return res.status(201).json({
      success: true,
      message: "Security scan completed successfully.",
      data: {
        scan,
        summary: result.summary,
        statusCode: result.statusCode,
      },
    });
  } catch (error) {
    next(error);
  }
};