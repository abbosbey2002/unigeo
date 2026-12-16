# Spec: "Ommabop" yangiliklar uchun API (backend vazifa)

- **Sana:** 2026-11-01
- **Kim uchun:** api.unigeo.uz (Django + DRF) backend dasturchisi → `forge-senior-backend-engineer`
- **Nima uchun:** sayt (`src/news.js`) "Ommabop" tabini faqat API ko'rishlar sonini qaytarganda ko'rsatadi. Hozir bunday maydon yo'q, shuning uchun tab yashirin.
- **Holat:** frontend tayyor. Backend o'zgarishi deploy qilinishi bilan tab o'zi paydo bo'ladi, frontendda o'zgarish kerak emas.

## Shartnoma (frontend aynan shuni kutadi)

1. `GET /api/main/news/` va `GET /api/main/news/{id}/` har bir element uchun **`views`** (butun son, ≥ 0) qaytaradi.
2. `GET /api/main/news/?ordering=-views` ko'rishlar soni bo'yicha kamayish tartibida qaytaradi. Teng bo'lsa `-created_at` bo'yicha. `page`, `page_size` va `category` bilan birga ishlashi kerak.
3. Ko'rishni hisoblash: `POST /api/main/news/{id}/view/` → `204`. Hisoblash GET'da bo'lmasin: kesh, botlar va prefetch sonni buzadi.
   - Auth talab qilinmaydi. Bitta IP+id uchun 30 daqiqada 1 marta sanaladi (throttle yoki Redis kalit).
   - Botlar (`User-Agent` bo'yicha) sanalmaydi.
   - Atomik: `F('views') + 1`, race condition bo'lmasin.
4. Ixtiyoriy, tavsiya etiladi: "Ommabop" faqat oxirgi 30 kun ichidagi materiallardan bo'lsin (`?ordering=-views&since=30d` yoki server tomonda default). Aks holda 2021-yilgi yangilik abadiy birinchi turadi.

Frontend 3-bandni hali chaqirmaydi. Endpoint tayyor bo'lgach, maqola ochilganda bitta `fetch(POST)` qo'shiladi (`src/news.js` → `initArticle`).

## Yo'l-yo'lakay topilgan narsalar (backend jamoasiga)

- **Rasmlarning kichik nusxalari yo'q.** Kartalar ~300 KB'lik original rasmlarni yuklaydi (bosh sahifada 6 ta = ~1.8 MB). Tavsiya: 640 px va 1280 px nusxalar (`image_640`, `image_1280` maydonlari).
- **`next` / `previous` havolalari `http://`.** HTTPS sahifada brauzer ularni bloklaydi. Frontend URL'ni o'zi yasaydi, lekin to'g'ri yechim `SECURE_PROXY_SSL_HEADER` / `USE_X_FORWARDED_HOST` sozlamasi.
- **Kategoriya nomlari tarjima qilinmagan:** `name_en = "Yangilik"`, `name_ru = "Yangilik"`, `"Elon"` (apostrofsiz). Frontend ma'lum id'lar (1, 2) uchun o'z tarjimasini ishlatadi.
- **Kontent sifati:** ba'zi `title_uz` bo'sh (masalan, id 367). Ba'zi o'zbekcha matnlarda turkcha harflar ishlatilgan (`saralaş`, `bosqiçi`, `ötkazildi` → `saralash`, `bosqichi`, `o‘tkazildi`). Bu CMS kiritish muammosi.
- **Ochiq OpenAPI sxemasi** (`/api/schema/`) `POST/PUT/DELETE /api/main/news/` ni ko'rsatadi. Ular autentifikatsiya talab qilishini tekshiring (biz tekshirmadik, so'rov yubormadik).
