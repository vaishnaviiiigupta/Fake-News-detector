const express = require("express");
const Parser = require("rss-parser");
const natural = require("natural");

const router = express.Router();
const parser = new Parser();

router.post("/check", async (req, res) => {
  try {
    const { headline } = req.body;

    if (!headline || headline.trim() === "") {
      return res.status(400).json({
        message: "Headline is required"
      });
    }

    // Search Google News RSS
    const feed = await parser.parseURL(
      `https://news.google.com/rss/search?q=${encodeURIComponent(headline)}`
    );

    let matchedArticles = [];

    for (const item of feed.items) {
      const articleText =
        `${item.title} ${item.contentSnippet || ""}`.toLowerCase();

      const similarity = natural.JaroWinklerDistance(
        headline.toLowerCase(),
        articleText
      );

      if (similarity >= 0.75) {
        matchedArticles.push({
          title: item.title,
          link: item.link,
          published: item.pubDate,
          similarity: Number((similarity * 100).toFixed(2))
        });
      }
    }

    // Sort by similarity descending
    matchedArticles.sort((a, b) => b.similarity - a.similarity);

    let status;
    let confidence;

    if (matchedArticles.length >= 3) {
      status = "Likely Reliable";
      confidence = 90;
    } else if (matchedArticles.length >= 1) {
      status = "Needs Verification";
      confidence = 60;
    } else {
      status = "Suspicious";
      confidence = 20;
    }

    res.json({
      headline,
      status,
      confidence,
      totalMatches: matchedArticles.length,
      articles: matchedArticles
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Error verifying news",
      error: err.message
    });
  }
});

module.exports = router;