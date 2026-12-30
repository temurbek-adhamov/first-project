# Prompt Engineering kursi sayti

Najot Ta’lim kursi uchun bitta sahifali sotuv sayti. Sayt `public/` papkasida, arizani `server.js` qabul qiladi.

## Ishga tushirish

```bash
BITRIX_WEBHOOK_URL="https://…/rest/…/…" npm start
```

| O‘zgaruvchi | Vazifasi |
| --- | --- |
| `BITRIX_WEBHOOK_URL` | Bitrix24 kiruvchi webhook manzili (`crm` huquqi bilan). Maxfiy, repoga yozilmaydi. Berilmasa, forma telefon raqamini ko‘rsatadi |
| `BITRIX_SOURCE_ID` | Lid manbasi. Standart: `UC_5QGUNK` (“web site”) |
| `PORT` | Standart: 3000 |
| `TRUST_PROXY` | Nginx kabi proksi ortida `1` |

Test: `npm test`

## Matnni yangilash

- Guruh sanalari: `public/index.html`, `id="royxat"`. Sanasi o‘tgan guruh o‘zi yashirinadi.
- Narx: shu fayl, `class="price"`.
- Prompt sinovi misollari: `public/app.js`, `KASB`.

Rasmlar Nano Banana 3, video Kling 3.0 bilan yaratilgan. Shrift: Rethink Sans (OFL).
