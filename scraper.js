const axios = require('axios');
const cheerio = require('cheerio');

const BASE_URL = 'https://books.toscrape.com/';

/**
 * Tək bir səhifədən kitab məlumatlarını çıxarır
 */
async function scrapePage(url) {
  const { data: html } = await axios.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (portfolio-scraper-bot)' },
  });
  const $ = cheerio.load(html);
  const books = [];

  $('article.product_pod').each((_, el) => {
    const title = $(el).find('h3 a').attr('title')?.trim() || '';
    const priceRaw = $(el).find('.price_color').text().trim(); // məs: "£51.77"
    const price = parseFloat(priceRaw.replace(/[^0-9.]/g, ''));
    const availability = $(el).find('.availability').text().trim();

    // reytinq class-ı: "star-rating Three" kimi gəlir
    const ratingClass = $(el).find('.star-rating').attr('class') || '';
    const ratingWord = ratingClass.replace('star-rating', '').trim();
    const ratingMap = { One: 1, Two: 2, Three: 3, Four: 4, Five: 5 };
    const rating = ratingMap[ratingWord] || null;

    let relativeLink = $(el).find('h3 a').attr('href') || '';
    // pagination səhifələrində link fərqli dərinlikdə olur, normallaşdırırıq
    relativeLink = relativeLink.replace('catalogue/', '');
    const link = BASE_URL + 'catalogue/' + relativeLink;

    books.push({
      title,
      price,
      currency: 'GBP',
      availability,
      rating,
      url: link,
      scraped_at: new Date().toISOString(),
    });
  });

  // növbəti səhifə varmı?
  const nextRelative = $('.next a').attr('href');
  const nextUrl = nextRelative ? BASE_URL + 'catalogue/' + nextRelative : null;

  return { books, nextUrl };
}

/**
 * Bütün kataloqu (və ya limit qədər səhifəni) gəzir
 * @param {number} maxPages - test üçün səhifə sayını məhdudlaşdırmaq (default: 3)
 */
async function scrapeCatalogue(maxPages = 3) {
  let url = BASE_URL + 'catalogue/page-1.html';
  let allBooks = [];
  let pageCount = 0;

  while (url && pageCount < maxPages) {
    console.log(`Scraping: ${url}`);
    const { books, nextUrl } = await scrapePage(url);
    allBooks = allBooks.concat(books);
    url = nextUrl;
    pageCount++;
    // saytı yormamaq üçün kiçik gecikmə
    await new Promise((r) => setTimeout(r, 300));
  }

  return allBooks;
}

module.exports = { scrapeCatalogue, scrapePage };
