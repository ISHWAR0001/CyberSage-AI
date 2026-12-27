const axios = require("axios");

const VT_BASE_URL =
  process.env.VIRUSTOTAL_BASE_URL ||
  "https://www.virustotal.com/api/v3";

const getHeaders = () => {
  if (!process.env.VIRUSTOTAL_API_KEY) {
    throw new Error("VirusTotal API key is not configured.");
  }

  return {
    "x-apikey": process.env.VIRUSTOTAL_API_KEY,
    Accept: "application/json",
  };
};

const lookupIndicator = async (type, value) => {
  const endpoints = {
    ip: `/ip_addresses/${encodeURIComponent(value)}`,
    domain: `/domains/${encodeURIComponent(value)}`,
    hash: `/files/${encodeURIComponent(value)}`,
    url: `/urls/${Buffer.from(value).toString("base64").replace(/=/g, "")}`,
  };

  if (!endpoints[type]) {
    throw new Error("Unsupported indicator type.");
  }

  try {
    const response = await axios.get(
      `${VT_BASE_URL}${endpoints[type]}`,
      {
        headers: getHeaders(),
        timeout: 15000,
      }
    );

    const attributes = response.data.data.attributes || {};
    const stats = attributes.last_analysis_stats || {};

    return {
      type,
      indicator: value,
      reputation: attributes.reputation ?? 0,
      analysisStats: {
        harmless: stats.harmless || 0,
        malicious: stats.malicious || 0,
        suspicious: stats.suspicious || 0,
        undetected: stats.undetected || 0,
        timeout: stats.timeout || 0,
      },
      country: attributes.country || null,
      asOwner: attributes.as_owner || null,
      lastAnalysisDate: attributes.last_analysis_date || null,
      rawData: response.data.data,
    };
  } catch (error) {
    if (error.response?.status === 404) {
      throw new Error("No threat intelligence report found for this indicator.");
    }

    if (error.response?.status === 401 || error.response?.status === 403) {
      throw new Error("VirusTotal API authentication or permission failed.");
    }

    if (error.response?.status === 429) {
      throw new Error("VirusTotal API rate limit exceeded. Try again later.");
    }

    throw error;
  }
};

module.exports = { lookupIndicator };