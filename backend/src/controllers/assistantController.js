const { generateAIResponse } = require("../services/aiService");

exports.askAssistant = async (req, res) => {
  try {
    const { message } = req.body;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid question.",
      });
    }

    if (message.length > 4000) {
      return res.status(400).json({
        success: false,
        message: "Question cannot exceed 4000 characters.",
      });
    }

    const answer = await generateAIResponse(message.trim());

    return res.status(200).json({
      success: true,
      message: "AI response generated successfully.",
      data: {
        question: message.trim(),
        answer,
      },
    });
  } catch (error) {
    console.error("AI Assistant Error:", error.message);

    return res.status(502).json({
      success: false,
      message: "AI service is temporarily unavailable. Please try again later.",
    });
  }
};