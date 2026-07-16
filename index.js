require('dotenv').config();
const cron = require('node-cron');
const { scrapeCatalogue } = require('./scraper');
const { analyzeBooks } = require('./aiAnalyze');
const { writeToSheet, ensureHeaderRow } = require('./sheetsWriter');

const MAX_PAGES = parseInt(process.env.MAX_PAGES || '3', 10);

async function runOnce() {
  console.log(`\n=== İş başladı: ${new Date().toLocaleString()} ===`);

  try {
    // 1. Scrape
    const books = await scrapeCatalogue(MAX_PAGES);
    console.log(`${books.length} kitab tapıldı.`);

    if (books.length === 0) {
      console.log('Heç bir data tapılmadı, dayandırılır.');
      return;
    }

    // 2. AI ilə kateqoriyalaşdırma + xülasə
    const { books: enrichedBooks, summary } = await analyzeBooks(books);

    // 3. Google Sheets-ə yaz (əgər GOOGLE_SHEET_ID varsa)
    if (process.env.GOOGLE_SHEET_ID) {
      await ensureHeaderRow();
      await writeToSheet(enrichedBooks, summary);
    } else {
      console.log('GOOGLE_SHEET_ID təyin olunmayıb — nəticə yalnız konsola çıxarılır:');
      console.log(JSON.stringify(enrichedBooks.slice(0, 5), null, 2));
      if (summary) console.log('\nXülasə:', summary);
    }

    console.log('=== İş uğurla tamamlandı ===\n');
  } catch (err) {
    console.error('Xəta baş verdi:', err.message);
  }
}

// Birbaşa "node index.js" ilə işə salınanda: bir dəfə icra et
if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.includes('--schedule')) {
    // Hər gün saat 09:00-da avtomatik işə sal
    console.log('Planlaşdırma rejimi aktivdir: hər gün saat 09:00-da işə düşəcək.');
    cron.schedule('0 9 * * *', runOnce);
    runOnce(); // ilk dəfə dərhal işə sal
  } else {
    runOnce();
  }
}

module.exports = { runOnce };
