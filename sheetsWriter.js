require('dotenv').config();
const { google } = require('googleapis');

/**
 * Google Service Account ilə autentifikasiya edir.
 * .env faylında GOOGLE_SERVICE_ACCOUNT_KEY_PATH göstərilməlidir
 * (Google Cloud Console-dan endirdiyin JSON key faylının yolu).
 */
function getAuthClient() {
  return new google.auth.GoogleAuth({
    keyFile: process.env.GOOGLE_SERVICE_ACCOUNT_KEY_PATH,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
}

/**
 * Kitab siyahısını Google Sheets-ə yazır.
 * Hər dəfə yeni sətirlər ƏLAVƏ edir (append) — beləliklə tarixçə saxlanılır
 * və qiymət dəyişikliyini zamanla izləmək mümkün olur.
 */
async function writeToSheet(books, summary) {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  if (!spreadsheetId) {
    throw new Error('GOOGLE_SHEET_ID .env faylında təyin olunmayıb');
  }

  const auth = getAuthClient();
  const sheets = google.sheets({ version: 'v4', auth });

  const rows = books.map((b) => [
    b.scraped_at,
    b.title,
    b.price,
    b.currency,
    b.rating,
    b.availability,
    b.category || '',
  ]);

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: 'Sheet1!A1',
    valueInputOption: 'USER_ENTERED',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: rows },
  });

  console.log(`${rows.length} sətir Google Sheets-ə yazıldı.`);

  if (summary) {
    // Xülasəni ayrı bir "Log" vərəqinə yazmaq istəsən, əvvəlcə həmin
    // adda vərəq yaratmalısan Google Sheets-də.
    console.log('AI xülasəsi:', summary);
  }
}

/**
 * İlk dəfə işə salınanda başlıq sətrini əlavə etmək üçün köməkçi funksiya.
 */
async function ensureHeaderRow() {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  const auth = getAuthClient();
  const sheets = google.sheets({ version: 'v4', auth });

  const header = [['scraped_at', 'title', 'price', 'currency', 'rating', 'availability', 'category']];

  const existing = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: 'Sheet1!A1:A1',
  });

  if (!existing.data.values) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: 'Sheet1!A1',
      valueInputOption: 'USER_ENTERED',
      requestBody: { values: header },
    });
    console.log('Başlıq sətri yaradıldı.');
  }
}

module.exports = { writeToSheet, ensureHeaderRow };
