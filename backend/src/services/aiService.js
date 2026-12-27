const SYSTEM_INSTRUCTION = `
You are CyberSage AI, a professional cybersecurity assistant.

Your responsibilities:
1. Explain cybersecurity concepts in clear and understandable language.
2. Help users understand network security, ethical hacking, vulnerabilities,
   malware, threat intelligence, and security best practices.
3. Provide defensive security guidance and remediation steps.
4. Explain technical topics with practical examples when useful.
5. Keep answers structured, accurate, and relevant to the question.

Safety rules:
- Only support authorized security testing and defensive activities.
- Do not provide instructions that facilitate unauthorized access,
  credential theft, malware deployment, or harmful cyber activity.
- When a request is unsafe, briefly explain the concern and offer a safe alternative.
- Never claim that a scan or security test was performed when it was not.
`;

const generateAIResponse = async (userMessage) => {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_MODEL || "deepseek/deepseek-chat";
  const baseURL = (
    process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1"
  ).replace(/\/+$/, "");

  if (!apiKey) {
    throw new Error("OpenRouter API key is not configured.");
  }

  const response = await fetch(`${baseURL}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:5173",
      "X-Title": "CyberSage AI",
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "system",
          content: SYSTEM_INSTRUCTION,
        },
        {
          role: "user",
          content: userMessage,
        },
      ],
      temperature: 0.5,
      max_tokens: 2048,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    console.error("OpenRouter API Error:", data);
    throw new Error(
      data?.error?.message || `OpenRouter request failed: ${response.status}`
    );
  }

  const answer = data?.choices?.[0]?.message?.content;

  if (!answer || typeof answer !== "string") {
    throw new Error("AI returned an empty response.");
  }

  return answer;
};

module.exports = { generateAIResponse };