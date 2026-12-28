const sendEmail = async (options) => {
  try {
    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.EMAIL_USER;

    if (!apiKey || !senderEmail) {
      throw new Error("Brevo API configuration is missing.");
    }

    console.log("MAIL TO =", options.email);

    const response = await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",
        headers: {
          "accept": "application/json",
          "api-key": apiKey,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          sender: {
            name: "CyberSage AI",
            email: senderEmail,
          },
          to: [
            {
              email: options.email,
            },
          ],
          subject: options.subject,
          htmlContent: options.html,
        }),
        signal: AbortSignal.timeout(15000),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("BREVO EMAIL ERROR:", result);
      throw new Error(
        result.message || "Brevo email delivery failed."
      );
    }

    console.log("BREVO MESSAGE ID =", result.messageId);

    return result;
  } catch (error) {
    console.error("EMAIL SERVICE ERROR:", error.message);
    throw error;
  }
};

module.exports = sendEmail;
