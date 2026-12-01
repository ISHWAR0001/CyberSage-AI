const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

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
  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    contents: userMessage,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.5,
      maxOutputTokens: 2048,
    },
  });

  const answer = response.text;

  if (!answer) {
    throw new Error("AI returned an empty response.");
  }

  return answer;
};

module.exports = { generateAIResponse };