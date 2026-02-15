import { Article } from "./types";

export function cleanArticle(raw: Article): Article {
  return {
    title: raw.title.trim(),
    author: raw.author ? raw.author.trim() : "N/A",
    date: raw.date ? raw.date.trim() : "N/A",
    url: raw.url,
    imageUrl: raw.imageUrl || "",
    body: raw.body
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "") // remove scripts
      .replace(/\s+/g, " ") // collapse all whitespace including newlines, tabs, multiple spaces
      .trim(),
  };
}
