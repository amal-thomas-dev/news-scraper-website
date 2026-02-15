# Crewe News Scraper (Full Stack)

A full-stack web application that scrapes the latest articles from Crewe Nub News and displays them in a modern UI.

This project includes:
- Backend: Node.js + Express + TypeScript (Cheerio + Puppeteer)
- Frontend: Vue 3 + Vite + TailwindCSS

## Project Structure

news-scraper-website/
- backend/   (Express + TypeScript scraping API)
- frontend/  (Vue 3 UI)
- README.md  (this file)

## Tech Stack

Backend:
- Node.js
- Express
- TypeScript
- Axios
- Cheerio
- Puppeteer

Frontend:
- Vue 3
- Vite
- TailwindCSS

## Run Locally

### Backend
cd backend
npm install
npm run dev

Backend runs on:
http://localhost:5001

API endpoint:
GET http://localhost:5001/api/articles

### Frontend
cd frontend
npm install
npm run dev

Frontend runs on:
http://localhost:5173

## Disclaimer

This project is for learning and portfolio use only.
All scraped content belongs to the original publisher.
