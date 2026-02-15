import axios from "axios";
import * as cheerio from "cheerio";
import puppeteer from "puppeteer";
import { Article } from "./types";
import { cleanArticle } from "./utils";

/**
 * Normalize URLs so that:
 * - #comments is removed
 * - query strings are removed
 * - trailing slash is removed
 */
function normalizeUrl(rawUrl: string): string {
  const noHash = rawUrl.split("#")[0] || "";
  const noQuery = noHash.split("?")[0] || "";
  return noQuery.endsWith("/") ? noQuery.slice(0, -1) : noQuery;
}

/**
 * Only keep actual article URLs.
 * Nub News articles usually contain:
 * /news/local-news/...
 * /motors/news/...
 */
function isValidArticleUrl(url: string): boolean {
  // Must contain "/news/" somewhere
  if (!url.includes("/news/")) return false;

  // Reject category pages like "/news/local-news/"
  // Article pages have extra slug after the category
  const parts = url.split("/").filter(Boolean);

  // Example:
  // https://crewe.nub.news/news/local-news/crewe-man-22-charged...
  // parts after domain: [news, local-news, crewe-man-22-charged...]
  const newsIndex = parts.indexOf("news");
  if (newsIndex === -1) return false;

  const afterNews = parts.slice(newsIndex + 1);

  // Need at least: category + slug
  if (afterNews.length < 2) return false;

  return true;
}

/**
 * Fetch all article links from homepage
 */
export async function getArticleLinks(homeUrl: string): Promise<string[]> {
  const res = await axios.get(homeUrl);
  const $ = cheerio.load(res.data);

  const links: string[] = [];

  $("a").each((_, el) => {
    const href = $(el).attr("href");
    if (!href) return;

    if (!href.includes("/news/")) return;

    const fullUrl = new URL(href, homeUrl).href;
    const normalized = normalizeUrl(fullUrl);

    if (isValidArticleUrl(normalized)) {
      links.push(normalized);
    }
  });

  // Remove duplicates safely
  return Array.from(new Set(links));
}

/**
 * Extract author + date from the first <p> tag inside <article>
 * Nub News format is usually:
 * "By Ryan Parker  13th Feb 2026"
 */
function extractAuthorAndDateFromFirstP(firstPText: string): {
  author: string;
  date: string;
} {
  let author = "N/A";
  let date = "N/A";

  // Extract author
  const authorMatch = firstPText.match(/By\s+(.+?)(\s{2,}|\n|$)/i);
  if (authorMatch && authorMatch[1]) {
    author = authorMatch[1].trim();
  }

  // Extract date (very common format: 13th Feb 2026)
  const dateMatch = firstPText.match(
    /(\d{1,2}(st|nd|rd|th)?\s+[A-Za-z]{3,}\s+\d{4})/i
  );
  if (dateMatch && dateMatch[1]) {
    date = dateMatch[1].trim();
  }

  return { author, date };
}


export function extractImageUrlCheerio($: cheerio.CheerioAPI): string | undefined {
  // 1. Try the 'hidden lg:block' or 'lg:hidden' main article image first
  const mainImg = $('div.w-full.overflow-hidden img')
    .first()
    .attr("src");
  if (mainImg && mainImg.startsWith("http")) return mainImg;

  // 2. Fallback to OG image if present
  const ogImage = $('meta[property="og:image"]').attr("content");
  if (ogImage && ogImage.startsWith("http")) return ogImage;

  // 3. Fallback to first article image (older pages)
  const articleImg = $("article img").first().attr("src");
  if (articleImg && articleImg.startsWith("http")) return articleImg;

  return ""; // no image found
}

/**
 * Scrape single article with Cheerio
 */
export async function scrapeWithCheerio(url: string): Promise<Article | null> {
  try {
    const res = await axios.get(url);
    const $ = cheerio.load(res.data);

    const articleEl = $("article");
    const pTags = articleEl.find("p").toArray();

    if (!pTags.length) return null;

    // Extract author/date from first <p>
    const firstPText = $(pTags[0]).text().trim();
    const { author, date } = extractAuthorAndDateFromFirstP(firstPText);

    /**
     * Body rules:
     * - skip first <p> (author/date)
     * - skip last <p> if it contains "CHECK OUT OUR"
     */
    const lastPText = pTags.length > 1 ? $(pTags[pTags.length - 1]).text() : "";
    const shouldDropLast =
      lastPText.toUpperCase().includes("CHECK OUT OUR") ||
      lastPText.toUpperCase().includes("JOBS SECTION");

    const endIndex = shouldDropLast ? pTags.length - 1 : pTags.length;

    const body = pTags
      .slice(1, endIndex)
      .map((p) => $(p).text().trim())
      .filter((line) => line.length > 0)
      .join("\n");

    const article: Article = {
      title: $("h1").first().text().trim(),
      author,
      date,
      url,
      body,
      imageUrl: extractImageUrlCheerio($) || "",
    };

    return cleanArticle(article);
  } catch (err) {
    return null;
  }
}

/**
 * Scrape single article with Puppeteer (fallback)
 */
export async function scrapeWithPuppeteer(url: string): Promise<Article | null> {
  try {
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: "networkidle2" });

    const article = await page.evaluate(() => {
      const articleEl = document.querySelector("article");
      if (!articleEl) return null;

      const pTags = Array.from(articleEl.querySelectorAll("p"));
      if (!pTags.length || !pTags[0]) return null;

      const firstPText = pTags[0].textContent?.trim() || "";

      // Author
      let author = "N/A";
      const authorMatch = firstPText.match(/By\s+(.+?)(\s{2,}|\n|$)/i);
      if (authorMatch && authorMatch[1]) {
        author = authorMatch[1].trim();
      }

      // Date
      let date = "N/A";
      const dateMatch = firstPText.match(
        /(\d{1,2}(st|nd|rd|th)?\s+[A-Za-z]{3,}\s+\d{4})/i
      );
      if (dateMatch && dateMatch[1]) {
        date = dateMatch[1].trim();
      }

      // Detect ad paragraph at end
      const lastPText = pTags[pTags.length - 1]?.textContent || "";
      const shouldDropLast =
        lastPText.toUpperCase().includes("CHECK OUT OUR") ||
        lastPText.toUpperCase().includes("JOBS SECTION");

      const endIndex = shouldDropLast ? pTags.length - 1 : pTags.length;

      const bodyText = pTags
        .slice(1, endIndex)
        .map((p) => p.textContent?.trim() || "")
        .filter((line) => line.length > 0)
        .join("\n");

        // Image priority:
      // 1) first article main image inside div.w-full.overflow-hidden
      // 2) og:image
      const ogImage = document
        .querySelector('meta[property="og:image"]')
        ?.getAttribute("content");

      const mainImg = articleEl.querySelector("div.w-full.overflow-hidden img")?.getAttribute("src");

      const imageUrl =
        (mainImg && mainImg.startsWith("http") ? mainImg : "") || (ogImage && ogImage.startsWith("http") ? ogImage : "");
        

      return {
        title: document.querySelector("h1")?.textContent || "",
        author,
        date,
        url: window.location.href,
        body: bodyText,
        imageUrl,
      };
    });

    await browser.close();
    if (!article) return null;

    return cleanArticle(article);
  } catch (err) {
    return null;
  }
}
