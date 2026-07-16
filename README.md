# 📚 Book Price Monitor — AI-Powered Web Scraping & Google Sheets Automation

Avtomatik olaraq bir kitab mağazası saytından (demo məqsədilə [books.toscrape.com](https://books.toscrape.com)) kitab
məlumatlarını (başlıq, qiymət, reytinq, stok statusu) çəkir, OpenAI API vasitəsilə janrlara görə kateqoriyalaşdırıb
qısa trend xülasəsi çıxarır və nəticəni Google Sheets-ə yazır — hər işə salındıqda tarixçəyə yeni sətirlər əlavə
edərək qiymət dəyişikliyini zaman içində izləməyə imkan verir.

Bu layihə real e-ticarət qiymət monitorinqi / lead-generation / data pipeline avtomatlaşdırma işlərinin
kiçildilmiş, tam işlək nümunəsidir.

## 🧩 Necə işləyir

```
[Web Scraping]  →  [AI Kateqoriyalaşdırma + Analiz]  →  [Google Sheets]
   (axios +              (OpenAI API)                    (googleapis)
    cheerio)
                              ↓
                    [node-cron ilə planlaşdırma]
                    (hər gün avtomatik işə düşür)
```

## 🛠 Texnologiyalar
- **Node.js**
- **axios + cheerio** — HTML scraping
- **OpenAI API** — məlumatın strukturlaşdırılması və analiz
- **Google Sheets API (googleapis)** — nəticələrin yazılması
- **node-cron** — avtomatik planlaşdırma

## 🚀 Quraşdırma

1. Asılılıqları quraşdır:
   ```bash
   npm install
   ```

2. `.env.example` faylını `.env` adı ilə kopyala və öz açarlarını daxil et:
   ```bash
   cp .env.example .env
   ```

3. **Google Sheets qoşulması üçün:**
   - [Google Cloud Console](https://console.cloud.google.com/)-da yeni layihə yarat
   - Google Sheets API-ni aktivləşdir
   - Service Account yarat və JSON key faylını endir
   - Həmin JSON faylın yolunu `.env`-də `GOOGLE_SERVICE_ACCOUNT_KEY_PATH`-ə yaz
   - Google Sheet yarat, onu Service Account-un e-poçt ünvanı ilə paylaş (Editor icazəsi ver)
   - Sheet ID-sini `.env`-də `GOOGLE_SHEET_ID`-ə yaz

4. **OpenAI API üçün:** `.env`-də `OPENAI_API_KEY` daxil et (bu addım opsionaldır — açar olmasa
   skript AI analizini ötürüb yalnız xam datanı yazacaq).

## ▶️ İstifadə

Bir dəfə işə sal:
```bash
node index.js
```

Hər gün avtomatik işə düşməsi üçün (planlaşdırma rejimi):
```bash
node index.js --schedule
```

## 📂 Fayl strukturu

| Fayl | Təyinatı |
|---|---|
| `scraper.js` | Saytdan kitab məlumatlarını çıxarır (pagination dəstəyi ilə) |
| `aiAnalyze.js` | OpenAI API ilə kateqoriyalaşdırma + trend xülasəsi |
| `sheetsWriter.js` | Google Sheets-ə append (əlavə etmə) formatında yazma |
| `index.js` | Bütün addımları birləşdirən əsas skript + cron planlaşdırma |

## 🔧 Real layihələrə uyğunlaşdırma

Bu şablon istənilən müştəri layihəsinə uyğunlaşdırıla bilər:
- **Fərqli sayt** → `scraper.js`-də CSS seçicilərini (selectors) dəyişmək kifayətdir
- **Dinamik/JS-based saytlar** → `cheerio` əvəzinə `playwright` istifadə edilə bilər
- **Digər çıxış** → Sheets əvəzinə Airtable, Notion, CRM (HubSpot) API-lərinə yazmaq mümkündür
- **Bildiriş** → Telegram/Slack bot API ilə qiymət düşəndə avtomatik xəbərdarlıq əlavə edilə bilər

## ⚠️ Qeyd

Bu layihə yalnız təhsil/portfolio məqsədilə açıq test saytından (`books.toscrape.com`) istifadə edir. Real
müştəri layihələrində scraping edərkən həmişə saytın `robots.txt` faylına və istifadə şərtlərinə əməl edilməlidir.
