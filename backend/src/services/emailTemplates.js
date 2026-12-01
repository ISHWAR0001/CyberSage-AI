const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[char];
  });

const emailLayout = ({
  preheader,
  eyebrow = "CYBERSAGE AI SECURITY",
  title,
  message,
  buttonText,
  buttonUrl,
  notice,
}) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#080f1d;font-family:Arial,Helvetica,sans-serif;color:#e2e8f0;">

  <div style="display:none;font-size:1px;color:#080f1d;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">
    ${escapeHtml(preheader)}
  </div>

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#080f1d;padding:35px 12px;">
    <tr>
      <td align="center">

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#111c2e;border:1px solid #26364d;border-radius:16px;overflow:hidden;">

          <tr>
            <td align="center" style="padding:32px 24px 22px;">
              <div style="display:inline-block;padding:12px 16px;border:1px solid #164e63;border-radius:14px;background-color:#0b2638;color:#22d3ee;font-size:24px;font-weight:bold;">
                &#9670;
              </div>

              <h1 style="margin:12px 0 4px;font-size:29px;line-height:1.2;color:#ffffff;">
                Cyber<span style="color:#22d3ee;">Sage</span>
              </h1>

              <p style="margin:0;color:#94a3b8;font-size:12px;">
                AI-Powered Cybersecurity Platform
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:0 30px;">
              <div style="height:1px;background-color:#26364d;"></div>
            </td>
          </tr>

          <tr>
            <td style="padding:30px 30px 20px;">

              <p style="margin:0 0 12px;color:#22d3ee;font-size:11px;font-weight:bold;letter-spacing:2px;">
                ${escapeHtml(eyebrow)}
              </p>

              <h2 style="margin:0 0 18px;color:#ffffff;font-size:25px;line-height:1.3;">
                ${escapeHtml(title)}
              </h2>

              <div style="color:#cbd5e1;font-size:15px;line-height:1.8;">
                ${message}
              </div>

              ${
                buttonUrl
                  ? `
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:28px 0;">
                  <tr>
                    <td align="center" bgcolor="#06b6d4" style="border-radius:9px;">
                      <a href="${escapeHtml(buttonUrl)}"
                         target="_blank"
                         style="display:inline-block;padding:14px 28px;color:#06121f;font-size:15px;font-weight:bold;text-decoration:none;border-radius:9px;">
                        ${escapeHtml(buttonText)}
                      </a>
                    </td>
                  </tr>
                </table>
                `
                  : ""
              }

              ${
                notice
                  ? `
                <div style="margin-top:22px;padding:14px 16px;background-color:#0b2638;border-left:3px solid #22d3ee;border-radius:5px;color:#bae6fd;font-size:13px;line-height:1.7;">
                  ${notice}
                </div>
                `
                  : ""
              }

            </td>
          </tr>

          <tr>
            <td style="padding:20px 30px;background-color:#0b1525;border-top:1px solid #26364d;text-align:center;">
              <p style="margin:0 0 7px;color:#94a3b8;font-size:12px;">
                Protected by CyberSage Security Systems
              </p>
              <p style="margin:0;color:#64748b;font-size:11px;line-height:1.6;">
                This is an automated security email. Please do not reply to this message.
              </p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>
</body>
</html>
`;

exports.verificationEmail = (name, url) =>
  emailLayout({
    preheader: "Verify your CyberSage AI account.",
    title: "Welcome to CyberSage AI!",
    message: `
      <p>Hello ${escapeHtml(name || "there")},</p>
      <p>Your CyberSage AI account has been created successfully. Please verify your email address to activate your account.</p>
      <p>Click the button below to complete email verification.</p>
    `,
    buttonText: "Verify My Email",
    buttonUrl: url,
    notice: "This verification link expires in 24 hours. If you did not create this account, you can ignore this email.",
  });

exports.passwordResetEmail = (url) =>
  emailLayout({
    preheader: "A password reset was requested for your account.",
    eyebrow: "ACCOUNT SECURITY",
    title: "Reset Your Password",
    message: `
      <p>We received a request to reset your CyberSage AI account password.</p>
      <p>Click the button below to choose a new password. If you did not request this change, you can safely ignore this email.</p>
    `,
    buttonText: "Reset My Password",
    buttonUrl: url,
    notice: "For your security, this password reset link expires in 1 hour. Never share this link with anyone.",
  });

exports.deviceApprovalEmail = (deviceInfo, ipAddress, url) =>
  emailLayout({
    preheader: "A login attempt from a new device needs your approval.",
    eyebrow: "NEW DEVICE DETECTED",
    title: "New Device Login Request",
    message: `
      <p>A login attempt was made to your CyberSage AI account from a device that is not currently trusted.</p>

      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:18px 0;background-color:#0b1525;border:1px solid #26364d;border-radius:8px;">
        <tr>
          <td style="padding:13px 15px;color:#94a3b8;font-size:13px;">Device</td>
          <td align="right" style="padding:13px 15px;color:#ffffff;font-size:13px;font-weight:bold;">
            ${escapeHtml(deviceInfo)}
          </td>
        </tr>
        <tr>
          <td colspan="2" style="height:1px;background-color:#26364d;"></td>
        </tr>
        <tr>
          <td style="padding:13px 15px;color:#94a3b8;font-size:13px;">IP Address</td>
          <td align="right" style="padding:13px 15px;color:#ffffff;font-size:13px;font-weight:bold;">
            ${escapeHtml(ipAddress)}
          </td>
        </tr>
      </table>

      <p>If this login attempt was made by you, review and approve the request.</p>
      <p>If you do not recognize this activity, reject the request immediately and change your password.</p>
    `,
    buttonText: "Review Login Request",
    buttonUrl: url,
    notice: "This login approval request expires in 10 minutes. Never approve a login request you did not initiate.",
  });