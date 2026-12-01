const dns = require("node:dns").promises;
const net = require("node:net");

const isPrivateIPv4 = (ip) => {
  const parts = ip.split(".").map(Number);

  if (parts.length !== 4 || parts.some((part) => part < 0 || part > 255)) {
    return true;
  }

  const [a, b] = parts;

  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    a >= 224 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127)
  );
};

const isPrivateIPv6 = (ip) => {
  const normalized = ip.toLowerCase().split("%")[0];

  if (normalized === "::" || normalized === "::1") return true;

  if (
    normalized.startsWith("fc") ||
    normalized.startsWith("fd") ||
    /^fe[89ab]/.test(normalized)
  ) return true;

  if (normalized.startsWith("::ffff:")) {
    const mappedIPv4 = normalized.substring(7);
    if (net.isIPv4(mappedIPv4)) return isPrivateIPv4(mappedIPv4);
  }

  return false;
};

const isPublicIP = (ip) => {
  const version = net.isIP(ip);

  if (version === 4) return !isPrivateIPv4(ip);
  if (version === 6) return !isPrivateIPv6(ip);

  return false;
};

exports.validateTargetUrl = async (input) => {
  let url;

  try {
    url = new URL(input);
  } catch {
    throw new Error("Please provide a valid website URL.");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Only HTTP and HTTPS URLs are allowed.");
  }

  if (url.username || url.password) {
    throw new Error("URLs containing credentials are not allowed.");
  }

  const hostname = url.hostname.toLowerCase();

  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal")
  ) {
    throw new Error("Local and internal network targets are not allowed.");
  }

  if (hostname.endsWith(".")) {
    throw new Error("Invalid hostname.");
  }

  if (net.isIP(hostname)) {
    if (!isPublicIP(hostname)) {
      throw new Error("Private or reserved IP addresses are not allowed.");
    }
  } else {
    let addresses;

    try {
      addresses = await dns.lookup(hostname, { all: true, verbatim: true });
    } catch {
      throw new Error("Unable to resolve the target hostname.");
    }

    if (!addresses.length || addresses.some(({ address }) => !isPublicIP(address))) {
      throw new Error("Target resolves to a private or restricted IP address.");
    }
  }

  return url;
};