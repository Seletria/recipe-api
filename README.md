# Recipe API

Node.js + Express ile yazılmış basit bir tarif (recipe) API'si. Tarifler `data/recipes.json` dosyasında saklanır.

## Kurulum

Proje adım adım şu şekilde oluşturuldu:

1. Proje klasörünü oluşturup içine girdik:

   ```bash
   mkdir recipy_api
   cd recipy_api
   ```

2. Node projesini başlattık:

   ```bash
   npm init -y
   ```

3. Express'i ekledik:

   ```bash
   npm i express
   ```

4. `.env` desteği için dotenv'i ekledik:

   ```bash
   npm i dotenv
   ```

5. Proje yapısını oluşturduk:

   ```
   src/
     app.js
     server.js
     routes/recipes.js
     middleware/logger.js
     middleware/validation.js
     utils/file.js
   data/
     recipes.json
   ```

6. `.env` dosyasına port bilgisini ekledik:

   ```
   PORT=3000
   ```

## Çalıştırma

```bash
npm start
```

Geliştirme sırasında otomatik yeniden başlatma için:

```bash
npm run dev
```

Sunucu varsayılan olarak `http://localhost:3000` adresinde çalışır.

## Endpoint'ler

| Metot  | Yol            | Açıklama                          |
| ------ | -------------- | --------------------------------- |
| GET    | `/`            | API'nin çalıştığını kontrol eder  |
| GET    | `/recipes`     | Tarifleri listeler (filtre + sayfalama) |
| GET    | `/recipes/:id` | Tek bir tarifi getirir            |
| POST   | `/recipes`     | Yeni tarif ekler                  |
| PUT    | `/recipes/:id` | Tarifi günceller                  |
| DELETE | `/recipes/:id` | Tarifi siler                      |

### Listeleme filtresi

`GET /recipes?category=Kahvaltı&difficulty=easy&ingredient=domates&search=menemen&page=1&limit=10`

- `category`, `ingredient`, `search`: büyük/küçük harf duyarsız arama
- `difficulty`: `easy`, `medium`, `hard`
- `page` / `limit`: sayfalama (`limit` en fazla 100)

Yanıt:

```json
{
  "data": [],
  "meta": { "page": 1, "limit": 10, "total": 0, "totalPages": 0 }
}
```

### Yeni tarif ekleme

`POST /recipes`

```json
{
  "name": "Menemen",
  "category": "Kahvaltı",
  "duration": 20,
  "difficulty": "easy",
  "ingredients": ["2 adet domates", "3 adet yumurta", "Tuz"]
}
```

- `name`: 2-50 karakter
- `duration`: pozitif tam sayı (dakika)
- `difficulty`: `easy` | `medium` | `hard`
- `ingredients`: en az 1 elemanlı string dizisi

## Notlar

- `.env` ve `node_modules/` git'e dahil edilmez.
- Tüm istekler `src/middleware/logger.js` ile konsola loglanır.
