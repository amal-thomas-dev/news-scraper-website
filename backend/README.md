# Backend - Crewe News Scraper API

This backend scrapes news articles from Crewe Nub News and exposes them via a REST API.

## Features

- Scrapes:
  - Title
  - Author
  - Date
  - Body
  - Image URL
  - Article URL
- Cheerio-based scraping for speed
- Puppeteer fallback for dynamic pages

## Tech Stack

- Node.js
- Express
- TypeScript
- Axios
- Cheerio
- Puppeteer

## Install

cd backend
npm install

## Run (Development)

npm run dev

Backend runs on:
http://localhost:5001

## API

GET /api/articles

Example:
http://localhost:5001/api/articles

Response example:
[
  {
    "title": "Example Title",
    "author": "Example Author",
    "date": "12th Feb 2026",
    "url": "https://crewe.nub.news/news/example",
    "body": "Article body text...",
    "imageUrl": "https://nub.news/api/image/123/article.jpeg"
  }
]

## Disclaimer

This project is for educational use.
All content belongs to the original publisher.
