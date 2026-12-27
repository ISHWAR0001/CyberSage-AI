const mongoose = require("mongoose");

const newsArticleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    summary: {
      type: String,
      default: "",
    },

    link: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    source: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      enum: ["Cybersecurity", "Artificial Intelligence"],
      required: true,
      index: true,
    },

    severity: {
      type: String,
      enum: ["Critical", "High", "Medium", "Low", "Informational"],
      default: "Informational",
    },

    publishedAt: {
      type: Date,
      default: Date.now,
    },

    fetchedAt: {
      type: Date,
      default: Date.now,
      expires: 2592000,
    },
  },
  {
    timestamps: true,
  }
);

newsArticleSchema.index({ publishedAt: -1 });
newsArticleSchema.index({ category: 1, publishedAt: -1 });

module.exports = mongoose.model("NewsArticle", newsArticleSchema);