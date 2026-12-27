const NewsArticle = require("../models/NewsArticle");

exports.getNews = async (req, res) => {
  try {
    const {
      category,
      search,
      page = 1,
      limit = 20,
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(50, Math.max(1, Number(limit) || 20));

    const filter = {};

    if (
      category &&
      ["Cybersecurity", "Artificial Intelligence"].includes(category)
    ) {
      filter.category = category;
    }

    if (search?.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { title: { $regex: escapedSearch, $options: "i" } },
        { description: { $regex: escapedSearch, $options: "i" } },
        { source: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    const skip = (currentPage - 1) * pageLimit;

    const [articles, total] = await Promise.all([
      NewsArticle.find(filter)
        .select("-__v")
        .sort({ publishedAt: -1 })
        .skip(skip)
        .limit(pageLimit)
        .lean(),

      NewsArticle.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: articles,
      pagination: {
        total,
        page: currentPage,
        limit: pageLimit,
        totalPages: Math.ceil(total / pageLimit),
      },
    });
  } catch (error) {
    console.error("Get News Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch news.",
    });
  }
};