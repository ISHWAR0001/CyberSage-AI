const http = require("node:http");
const https = require("node:https");
const dns = require("node:dns").promises;
const net = require("node:net");

const { validateTargetUrl } = require("./urlSecurity");

const MAX_REDIRECTS = 3;
const REQUEST_TIMEOUT = 8000;

const isPublicIP = (ip) => {
  const version = net.isIP(ip);

  if (version === 4) {
    const [a, b] = ip.split(".").map(Number);

    return !(
      a === 0 ||
      a === 10 ||
      a === 127 ||
      a >= 224 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 192 && b === 0) ||
      (a === 198 && (b === 18 || b === 19 || b === 51)) ||
      (a === 203 && b === 0)
    );
  }

  if (version === 6) {
    const value = ip.toLowerCase().split("%")[0];

    if (
      value === "::" ||
      value === "::1" ||
      value.startsWith("fc") ||
      value.startsWith("fd") ||
      /^fe[89ab]/.test(value)
    )
      return false;

    if (value.startsWith("::ffff:")) {
      const mapped = value.slice(7);
      if (net.isIPv4(mapped)) return isPublicIP(mapped);
    }

    return true;
  }

  return false;
};

const getPinnedAddress = async (hostname) => {
  if (net.isIP(hostname)) {
    if (!isPublicIP(hostname)) {
      throw new Error("Restricted target IP address.");
    }

    return hostname;
  }

  const addresses = await dns.lookup(hostname, {
    all: true,
    verbatim: true,
  });

  if (
    !addresses.length ||
    addresses.some(({ address }) => !isPublicIP(address))
  ) {
    throw new Error("Target resolves to a restricted IP address.");
  }

  return addresses[0].address;
};

const requestOnce = (url, pinnedAddress) =>
  new Promise((resolve, reject) => {
    const transport = url.protocol === "https:" ? https : http;
    const family = net.isIP(pinnedAddress);

    const request = transport.request(
      url,
      {
        method: "HEAD",
        timeout: REQUEST_TIMEOUT,
        headers: {
          "User-Agent": "CyberSageAI-SecurityScanner/1.0",
          Accept: "*/*",
          Connection: "close",
        },
        lookup: (_hostname, options, callback) => {
          if (options?.all) {
            callback(null, [
              {
                address: pinnedAddress,
                family,
              },
            ]);
          } else {
            callback(null, pinnedAddress, family);
          }
        },
        servername: net.isIP(url.hostname) ? undefined : url.hostname,
      },
      (response) => {
        response.resume();

        resolve({
          statusCode: response.statusCode,
          headers: response.headers,
        });
      },
    );

    request.on("timeout", () => {
      request.destroy(new Error("Target request timed out."));
    });

    request.on("error", reject);
    request.end();
  });

exports.fetchTargetHeaders = async (input) => {
  let currentUrl = await validateTargetUrl(input);

  for (let redirect = 0; redirect <= MAX_REDIRECTS; redirect++) {
    const pinnedAddress = await getPinnedAddress(currentUrl.hostname);

    const response = await requestOnce(currentUrl, pinnedAddress);

    if (
      response.statusCode >= 300 &&
      response.statusCode < 400 &&
      response.headers.location
    ) {
      if (redirect === MAX_REDIRECTS) {
        throw new Error("Maximum redirect limit exceeded.");
      }

      currentUrl = await validateTargetUrl(
        new URL(response.headers.location, currentUrl).toString(),
      );

      continue;
    }

    return {
      finalUrl: currentUrl.toString(),
      statusCode: response.statusCode,
      headers: response.headers,
    };
  }

  throw new Error("Unable to complete target request.");
};
