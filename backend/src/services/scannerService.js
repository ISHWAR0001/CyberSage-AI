const { fetchTargetHeaders } = require("../utils/safeHttpRequest");

const analyzeSecurity = (url, headers) => {
  const findings = [];
  const isHttps = url.startsWith("https://");

  const addFinding = (title, severity, description, recommendation, category) => {
    findings.push({
      title,
      severity,
      description,
      recommendation,
      category,
    });
  };

  // HTTPS check
  if (!isHttps) {
    addFinding(
      "HTTPS Not Enabled",
      "High",
      "The target website is using HTTP instead of HTTPS. Data exchanged with the website may be transmitted without encryption.",
      "Configure a valid TLS certificate and redirect all HTTP traffic to HTTPS.",
      "Transport Security"
    );
  }

  // Strict Transport Security
  if (isHttps && !headers["strict-transport-security"]) {
    addFinding(
      "HSTS Header Missing",
      "Medium",
      "The website does not return a Strict-Transport-Security header.",
      "Configure Strict-Transport-Security with an appropriate max-age value.",
      "Security Headers"
    );
  }

  // Content Security Policy
  if (!headers["content-security-policy"]) {
    addFinding(
      "Content Security Policy Missing",
      "Medium",
      "No Content-Security-Policy header was detected in the response.",
      "Define a suitable Content-Security-Policy to restrict trusted content sources.",
      "Security Headers"
    );
  }

  // Clickjacking protection
  if (
    !headers["x-frame-options"] &&
    !headers["content-security-policy"]?.toLowerCase().includes("frame-ancestors")
  ) {
    addFinding(
      "Clickjacking Protection Missing",
      "Low",
      "Neither X-Frame-Options nor a CSP frame-ancestors directive was detected.",
      "Configure X-Frame-Options or Content-Security-Policy frame-ancestors.",
      "Security Headers"
    );
  }

  // MIME sniffing protection
  if (headers["x-content-type-options"]?.toLowerCase() !== "nosniff") {
    addFinding(
      "MIME Sniffing Protection Missing",
      "Low",
      "The response does not include X-Content-Type-Options: nosniff.",
      "Add the X-Content-Type-Options: nosniff response header.",
      "Security Headers"
    );
  }

  // Referrer policy
  if (!headers["referrer-policy"]) {
    addFinding(
      "Referrer Policy Missing",
      "Low",
      "No Referrer-Policy header was detected.",
      "Configure a suitable Referrer-Policy such as strict-origin-when-cross-origin.",
      "Security Headers"
    );
  }

  // Permissions policy
  if (!headers["permissions-policy"]) {
    addFinding(
      "Permissions Policy Missing",
      "Info",
      "No Permissions-Policy header was detected.",
      "Define a Permissions-Policy to control access to browser features.",
      "Security Headers"
    );
  }

  // Cookie security
  const cookies = headers["set-cookie"] || [];

  for (const cookie of cookies) {
    const name = cookie.split("=")[0] || "Unknown cookie";
    const lowerCookie = cookie.toLowerCase();

    if (isHttps && !lowerCookie.includes("; secure")) {
      addFinding(
        `Cookie Missing Secure Flag: ${name}`,
        "Medium",
        `The ${name} cookie does not appear to have the Secure attribute.`,
        "Set the Secure attribute so the cookie is sent only over HTTPS.",
        "Cookie Security"
      );
    }

    if (!lowerCookie.includes("; httponly")) {
      addFinding(
        `Cookie Missing HttpOnly Flag: ${name}`,
        "Medium",
        `The ${name} cookie does not appear to have the HttpOnly attribute.`,
        "Set HttpOnly for cookies that do not need JavaScript access.",
        "Cookie Security"
      );
    }

    if (!lowerCookie.includes("; samesite=")) {
      addFinding(
        `Cookie Missing SameSite Attribute: ${name}`,
        "Low",
        `The ${name} cookie does not appear to specify a SameSite attribute.`,
        "Set an appropriate SameSite value such as Lax or Strict.",
        "Cookie Security"
      );
    }
  }

  return findings;
};

const calculateRiskScore = (findings) => {
  const weights = {
    Critical: 40,
    High: 25,
    Medium: 15,
    Low: 7,
    Info: 0,
  };

  const total = findings.reduce(
    (score, finding) => score + weights[finding.severity],
    0
  );

  return Math.min(total, 100);
};

exports.scanWebsite = async (targetUrl) => {
  const result = await fetchTargetHeaders(targetUrl);

  const findings = analyzeSecurity(result.finalUrl, result.headers);

  return {
    targetUrl: result.finalUrl,
    statusCode: result.statusCode,
    scanType: "passive",
    riskScore: calculateRiskScore(findings),
    findings,
    summary: {
      total: findings.length,
      critical: findings.filter((f) => f.severity === "Critical").length,
      high: findings.filter((f) => f.severity === "High").length,
      medium: findings.filter((f) => f.severity === "Medium").length,
      low: findings.filter((f) => f.severity === "Low").length,
      info: findings.filter((f) => f.severity === "Info").length,
    },
  };
};