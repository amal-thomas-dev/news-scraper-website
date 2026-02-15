import express from "express";
import cors from "cors";
import { getArticleLinks, scrapeWithCheerio, scrapeWithPuppeteer } from "./scraper";
import { Article } from "./types";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5001;
const HOME_URL = "https://crewe.nub.news/"; // replace with any news homepage

// Get all articles
app.get("/api/articles", async (_req, res) => {
  try {
    const links = await getArticleLinks(HOME_URL);
    console.log("The links are ", links);
    const articles: Article[] = [];

    for (const link of links.slice(0, 10)) { // limiting to 10 articles for demo
      let article = await scrapeWithCheerio(link);
      if (!article) article = await scrapeWithPuppeteer(link);
      if (article) articles.push(article);
    }
    console.log("The length of the scraped articles are:", articles.length);
    console.log("The scraped articles are: ",articles);
    res.json(articles);
  } catch (err) {
    res.status(500).json({ message: "Error fetching articles" });
  }
});

app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
