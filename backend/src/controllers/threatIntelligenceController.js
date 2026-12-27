const { lookupIndicator } = require("../services/threatIntelligenceService");

const validateIndicator = (type, value) => {
  if (!["ip", "domain", "url", "hash"].includes(type)) {
    return "Invalid indicator type.";
  }

  if (typeof value !== "string" || !value.trim() || value.length > 2048) {
    return "Please provide a valid indicator.";
  }

  const indicator = value.trim();

  if (type === "hash" && !/^(?:[a-fA-F0-9]{32}|[a-fA-F0-9]{40}|[a-fA-F0-9]{64})$/.test(indicator)) {
    return "Please provide a valid MD5, SHA1 or SHA256 hash.";
  }

  if (type === "ip") {
    const net = require("net");

    if (!net.isIP(indicator)) {
      return "Please provide a valid IP address.";
    }
  }

  if (type === "url") {
    try {
      const parsed = new URL(indicator);

      if (!["http:", "https:"].includes(parsed.protocol)) {
        return "Only HTTP and HTTPS URLs are supported.";
      }
    } catch {
      return "Please provide a valid URL.";
    }
  }

  if (type === "domain" &&
      !/^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$/.test(indicator)) {
    return "Please provide a valid domain name.";
  }

  return null;
};

exports.analyzeIndicator = async (req, res, next) => {
  try {
    const { type, value } = req.body;

    const validationError = validateIndicator(type, value);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const result = await lookupIndicator(type, value.trim());

    return res.status(200).json({
      success: true,
      message: "Threat intelligence lookup completed.",
      data: result,
    });
  } catch (error) {
    if (error.response?.status === 429) {
      return res.status(429).json({
        success: false,
        message: "VirusTotal rate limit exceeded. Try again later.",
      });
    }

    if (error.response?.status === 404) {
      return res.status(404).json({
        success: false,
        message: "No report found for this indicator.",
      });
    }

    if ([401, 403].includes(error.response?.status)) {
      return res.status(502).json({
        success: false,
        message: "VirusTotal authentication or API permission failed.",
      });
    }

    if (error.message?.includes("No threat intelligence report")) {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};