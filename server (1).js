const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
app.use(cors());
app.use(express.json());

// eSale API credentials
const ESALE_URL = 'http://185.43.6.131:3001/api/products';
const ESALE_AUTH = 'Basic ' + Buffer.from('user:1234758691!').toString('base64');

// Telegram config
const TG_TOKEN = 'YOUR_BOT_TOKEN'; // o'zgartiring
const TG_CHAT  = 'YOUR_CHAT_ID';   // o'zgartiring

// GET /api/products — eSale'dan mahsulotlarni olish
app.get('/api/products', async (req, res) => {
  try {
    const response = await fetch(ESALE_URL, {
      headers: { 'Authorization': ESALE_AUTH }
    });
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'eSale ulanmadi: ' + err.message });
  }
});

// POST /api/order — zakaz qabul qilish va Telegramga yuborish
app.post('/api/order', async (req, res) => {
  try {
    const { name, phone, address, items, total, delivery } = req.body;

    const itemsText = items.map(i =>
      `• ${i.name} x${i.qty} = ${i.price.toLocaleString()} so'm`
    ).join('\n');

    const message = `🛒 YANGI ZAKAZ\n\n`
      + `👤 Ism: ${name}\n`
      + `📞 Telefon: ${phone}\n`
      + `📍 Manzil: ${address}\n\n`
      + `📦 Mahsulotlar:\n${itemsText}\n\n`
      + `🚚 Yetkazib berish: ${delivery.toLocaleString()} so'm\n`
      + `💰 JAMI: ${total.toLocaleString()} so'm`;

    await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: TG_CHAT, text: message })
    });

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Health check
app.get('/', (req, res) => res.json({ status: 'ok', message: 'Airport IceCream API' }));

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
