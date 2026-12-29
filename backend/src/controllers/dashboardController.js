const mongoose = require("mongoose");
const SecurityScan = require("../models/SecurityScan");
const SecurityEvent = require("../models/SecurityEvent");

exports.getDashboardOverview = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);

    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);
    sevenDaysAgo.setUTCHours(0, 0, 0, 0);

    // Fetch the user's actual scans.
    const [
      totalScans,
      latestScan,
      findingStats,
      weeklyStats,
      recentScans,
      recentSecurityEvents,
    ] = await Promise.all([
      SecurityScan.countDocuments({ user: userId }),

      SecurityScan.findOne({ user: userId })
        .sort({ scannedAt: -1 })
        .select("riskScore scannedAt targetUrl status"),

      SecurityScan.aggregate([
        { $match: { user: userId } },
        { $unwind: "$findings" },
        {
          $group: {
            _id: "$findings.severity",
            count: { $sum: 1 },
          },
        },
      ]),

      SecurityScan.aggregate([
        {
          $match: {
            user: userId,
            scannedAt: { $gte: sevenDaysAgo, $lte: now },
          },
        },
        {
          $unwind: {
            path: "$findings",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$scannedAt",
                timezone: "UTC",
              },
            },
            scans: { $addToSet: "$_id" },
            vulnerabilities: {
              $sum: {
                $cond: [{ $ne: ["$findings", null] }, 1, 0],
              },
            },
          },
        },
      ]),

      SecurityScan.find({ user: userId })
        .sort({ scannedAt: -1 })
        .limit(10)
        .select("targetUrl status riskScore findings scannedAt")
        .lean(),

      SecurityEvent.find({ user: userId })
        .sort({ occurredAt: -1 })
        .limit(10)
        .select(
          "eventType severity title description deviceInfo ipAddress occurredAt",
        )
        .lean(),
    ]);

    const severityCounts = {
      Critical: 0,
      High: 0,
      Medium: 0,
      Low: 0,
      Info: 0,
    };

    findingStats.forEach((item) => {
      severityCounts[item._id] = item.count;
    });

    const totalFindings = Object.values(severityCounts).reduce(
      (total, count) => total + count,
      0,
    );

    const weeklyMap = new Map(
      weeklyStats.map((item) => [
        item._id,
        {
          scans: item.scans.length,
          vulnerabilities: item.vulnerabilities,
        },
      ]),
    );

    const weeklyActivity = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(sevenDaysAgo);
      date.setUTCDate(date.getUTCDate() + i);

      const key = date.toISOString().slice(0, 10);
      const stats = weeklyMap.get(key) || {
        scans: 0,
        vulnerabilities: 0,
      };

      weeklyActivity.push({
        date: key,
        day: date.toLocaleDateString("en-US", {
          weekday: "short",
          timeZone: "UTC",
        }),
        scans: stats.scans,
        vulnerabilities: stats.vulnerabilities,
      });
    }

    const scanActivity = recentScans.map((scan) => ({
      id: scan._id,
      type: "scan",
      title:
        scan.status === "completed"
          ? "Security scan completed"
          : "Security scan failed",
      description: `${scan.targetUrl} — ${scan.findings.length} findings`,
      status: scan.status,
      riskScore: scan.riskScore,
      findings: scan.findings.length,
      scannedAt: scan.scannedAt,
    }));

    const securityEventActivity = recentSecurityEvents.map((event) => ({
      id: event._id,
      type: "security_event",
      title: event.title,
      description: event.description,
      status: event.eventType,
      severity: event.severity,
      deviceInfo: event.deviceInfo,
      ipAddress: event.ipAddress,
      scannedAt: event.occurredAt,
    }));

    const recentActivity = [...scanActivity, ...securityEventActivity]
      .sort(
        (a, b) =>
          new Date(b.scannedAt).getTime() - new Date(a.scannedAt).getTime(),
      )
      .slice(0, 10);

    return res.status(200).json({
      success: true,
      data: {
        overview: {
          totalScans,
          totalFindings,
          criticalFindings: severityCounts.Critical,
          highFindings: severityCounts.High,
          mediumFindings: severityCounts.Medium,
          lowFindings: severityCounts.Low,
          infoFindings: severityCounts.Info,
          activeScans: 0,
          threatsDetected: 0,
          securityScore: latestScan
            ? Math.max(0, 100 - latestScan.riskScore)
            : 0,
        },
        latestScan,
        weeklyActivity,
        recentActivity,
      },
    });
  } catch (error) {
    next(error);
  }
};
