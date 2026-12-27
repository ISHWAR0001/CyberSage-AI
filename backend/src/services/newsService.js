const Parser = require("rss-parser");
const NewsArticle = require("../models/NewsArticle");

const parser = new Parser({
  timeout: 15000,
  headers: {
    "User-Agent": "CyberSage-AI-NewsAggregator/1.0",
  },
});

const NEWS_FEEDS = [
  // Cybersecurity sources
  {
    name: "CISA",
    url: "https://www.cisa.gov/cybersecurity-advisories/all.xml",
    category: "Cybersecurity",
  },
  {
    name: "BleepingComputer",
    url: "https://www.bleepingcomputer.com/feed/",
    category: "Cybersecurity",
  },
  {
    name: "The Hacker News",
    url: "https://feeds.feedburner.com/TheHackersNews",
    category: "Cybersecurity",
  },

  // Artificial Intelligence sources
  {
    name: "OpenAI",
    url: "https://openai.com/news/rss.xml",
    category: "Artificial Intelligence",
  },
  {
    name: "Google AI",
    url: "https://blog.google/technology/ai/rss/",
    category: "Artificial Intelligence",
  },
  {
    name: "Hugging Face",
    url: "https://huggingface.co/blog/feed.xml",
    category: "Artificial Intelligence",
  },
];

const cleanText = (value = "") => {
  return String(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 2000);
};

const isValidArticleUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
};

const fetchFeed = async (feed) => {
  try {
    const parsedFeed = await parser.parseURL(feed.url);

    const operations = (parsedFeed.items || [])
      .map((item) => {
        const link = item.link?.trim();

        if (!item.title || !link || !isValidArticleUrl(link)) {
          return null;
        }

        const publishedAt = new Date(
          item.isoDate || item.pubDate || Date.now()
        );

        if (Number.isNaN(publishedAt.getTime())) {
          return null;
        }

        // Ignore articles older than 30 days.
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        if (publishedAt < thirtyDaysAgo) {
          return null;
        }

        const description = cleanText(
          item.contentSnippet || item.content || item.description || ""
        );

        return {
          updateOne: {
            filter: { link },
            update: {
              $set: {
                fetchedAt: new Date(),
              },
              $setOnInsert: {
                title: cleanText(item.title),
                description,
                summary: "",
                link,
                source: feed.name,
                category: feed.category,
                severity: "Informational",
                publishedAt,
              },
            },
            upsert: true,
          },
        };
      })
      .filter(Boolean);

    if (operations.length > 0) {
      const result = await NewsArticle.bulkWrite(operations, {
        ordered: false,
      });

      return {
        source: feed.name,
        fetched: operations.length,
        inserted: result.upsertedCount || 0,
      };
    }

    return {
      source: feed.name,
      fetched: 0,
      inserted: 0,
    };
  } catch (error) {
    console.error(`News feed error (${feed.name}):`, error.message);

    return {
      source: feed.name,
      error: error.message,
    };
  }
};

const syncNews = async () => {
  console.log("Starting CyberSage AI news synchronization...");

  const results = await Promise.all(
    NEWS_FEEDS.map((feed) => fetchFeed(feed))
  );

  const summary = {
    totalSources: NEWS_FEEDS.length,
    successfulSources: results.filter((r) => !r.error).length,
    failedSources: results.filter((r) => r.error).length,
    totalFetched: results.reduce((sum, r) => sum + (r.fetched || 0), 0),
    totalInserted: results.reduce((sum, r) => sum + (r.inserted || 0), 0),
    results,
  };

  console.log("News synchronization completed:", summary);

  return summary;
};

module.exports = { syncNews };