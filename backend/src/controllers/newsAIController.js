const NewsArticle = require("../models/NewsArticle");
const { analyzeNewsArticle } = require("../services/newsAIService");

exports.analyzeNews = async (req, res) => {
  try {
    const { articleId } = req.body;

    if (!articleId || !/^[a-fA-F0-9]{24}$/.test(articleId)) {
      return res.status(400).json({
        success: false,
        message: "A valid news article ID is required.",
      });
    }

    const article = await NewsArticle.findById(articleId).lean();

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "News article not found.",
      });
    }

    const analysis = await analyzeNewsArticle(article);

    return res.status(200).json({
      success: true,
      message: "AI news analysis completed successfully.",
      data: {
        articleId: article._id,
        title: article.title,
        analysis,
        analyzedAt: new Date(),
      },
    });
  } catch (error) {
    console.error("News AI Analysis Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to analyze this news article right now.",
    });
  }
};