require('dotenv').config();

// Google Gemini API — pulsuz limit daxilində işləyir, kart tələb etmir
// Açar almaq üçün: https://aistudio.google.com/apikey
const GEMINI_API_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent';
/**
 * Kitab siyahısını AI-yə göndərib kateqoriya + trend analizini alır.
 * Nəticə: hər kitaba əlavə edilmiş "category" sahəsi + ümumi xülasə.
 */
async function analyzeBooks(books) {
  if (!process.env.GEMINI_API_KEY) {
    console.warn('GEMINI_API_KEY tapılmadı — AI analizi ötürülür, xam data qaytarılır.');
    return { books, summary: null };
  }

  // Token limitinə düşməmək üçün yalnız lazımi sahələri göndəririk
  const compact = books.map((b, i) => ({
    i,
    title: b.title,
    price: b.price,
    rating: b.rating,
  }));

  const prompt = `
Aşağıda bir kitab mağazasından çəkilmiş kitab siyahısı var (JSON).
Hər kitab üçün ehtimal olunan janr/kateqoriya təyin et (məs: Fiction, Non-Fiction, Children, Romance, Poetry, Science, History, Other).
Həmçinin ümumi qiymət tendensiyası haqqında 2-3 cümləlik qısa xülasə yaz (ən bahalı/ucuz kateqoriya, orta qiymət və s.).

Yalnız aşağıdakı JSON formatında cavab ver, başqa heç nə yazma:
{
  "categorized": [{"i": 0, "category": "Fiction"}, ...],
  "summary": "qısa xülasə mətni"
}

Kitablar:
${JSON.stringify(compact)}
`.trim();

  const response = await fetch(`${GEMINI_API_URL}?key=${process.env.GEMINI_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
      },
    }),
  });

  const data = await response.json();

  if (data.error) {
    console.error('Gemini API xətası:', data.error.message);
    return { books, summary: null };
  }

  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    console.error('AI cavabı JSON kimi parse olunmadı:', raw);
    return { books, summary: null };
  }

  const categoryMap = new Map(parsed.categorized.map((c) => [c.i, c.category]));
  const enriched = books.map((b, i) => ({
    ...b,
    category: categoryMap.get(i) || 'Other',
  }));

  return { books: enriched, summary: parsed.summary };
}

module.exports = { analyzeBooks };
