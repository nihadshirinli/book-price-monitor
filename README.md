# 📚 Book Price Monitor — AI-Powered Web Scraping & Google Sheets Automation

Automatically scrapes book data (title, price, rating, stock status) from a bookstore site (demo target:
[books.toscrape.com](https://books.toscrape.com)), categorizes each book by genre and generates a short trend
summary using the Gemini API, and writes the results to Google Sheets — appending new rows on every run so
you can track price changes over time.

This project is a small, fully working example of the kind of real-world e-commerce price monitoring /
lead-generation / data pipeline automation work that's commonly requested in freelance projects.

## 🧩 How it works

```
[Web Scraping]  →  [AI Categorization + Analysis]  →  [Google Sheets]
   (axios +              (Gemini API)                  (googleapis)
    cheerio)
                              ↓
                    [Scheduling via node-cron]
                    (runs automatically every day)
```

## 🛠 Tech stack
- **Node.js**
- **axios + cheerio** — HTML scraping
- **Google Gemini API** — data categorization and analysis
- **Google Sheets API (googleapis)** — writing results
- **node-cron** — automatic scheduling

## 🚀 Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in your own keys:
   ```bash
   cp .env.example .env
   ```

3. **To connect Google Sheets:**
   - Create a new project in [Google Cloud Console](https://console.cloud.google.com/)
   - Enable the Google Sheets API
   - Create a Service Account and download the JSON key file
   - Set the path to that JSON file in `.env` as `GOOGLE_SERVICE_ACCOUNT_KEY_PATH`
   - Create a Google Sheet and share it with the Service Account's email address (Editor access)
   - Copy the Sheet ID into `.env` as `GOOGLE_SHEET_ID`

4. **For the Gemini API:** add your `GEMINI_API_KEY` to `.env` (this step is optional — without a key,
   the script skips AI analysis and writes only the raw scraped data).

## ▶️ Usage

Run once:
```bash
node index.js
```

Run on a daily schedule (keeps running in the background):
```bash
node index.js --schedule
```

## 📂 Project structure

| File | Purpose |
|---|---|
| `scraper.js` | Extracts book data from the site (with pagination support) |
| `aiAnalyze.js` | Categorizes books and generates a trend summary via the Gemini API |
| `sheetsWriter.js` | Appends rows to Google Sheets |
| `index.js` | Orchestrates all steps + handles cron scheduling |

## 🔧 Adapting this for real client projects

This template can be adapted to almost any automation job:
- **Different target site** → just update the CSS selectors in `scraper.js`
- **Dynamic/JS-heavy sites** → swap `cheerio` for `playwright` for full browser rendering
- **Different destination** → write to Airtable, Notion, or a CRM (e.g. HubSpot) instead of Sheets
- **Alerts** → add a Telegram/Slack bot integration to notify when a price drops

## ⚠️ Note

This project uses a public scraping sandbox site (`books.toscrape.com`) for demonstration purposes only.
When scraping real client targets, always check the site's `robots.txt` and terms of service first.
