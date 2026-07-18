const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Mock data dla MVP
const products = [
  {
    id: 1,
    name: 'Trymer elektryczny',
    price: 45.00,
    image: 'https://a.allegroimg.com/original/117817/72c35aab4afcb0cc0ad23d45bbcf/ELEKTRYCZNE-MASZYNKA-DO-STRZYZENIA-LAP-DLA-KOTA-I-PSA-5W-TRYMER-DO-WLOSOW',
    description: 'Bezprzewodowa maszynka do strzyżenia łap',
    donation: 4.50
  },
  {
    id: 2,
    name: 'Bidon 2w1',
    price: 29.50,
    image: 'https://via.placeholder.com/300x300?text=Bidon+2w1',
    description: 'Składany pojemnik na wodę i karmę',
    donation: 2.95
  },
  {
    id: 3,
    name: 'Mata węchowa',
    price: 49.99,
    image: 'https://via.placeholder.com/300x300?text=Mata+Wechowa',
    description: 'Zabawka edukacyjna na przysmaki',
    donation: 5.00
  }
];

// Mock orders storage
let orders = [];
let users = [];

// API Routes
app.get('/api/products', (req, res) => {
  res.json(products);
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).json({ error: 'Produkt nie znaleziony' });
  res.json(product);
});

// Checkout - przygotowanie do Przelewy24
app.post('/api/checkout', (req, res) => {
  const { items, email, total, donation } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'Koszyk jest pusty' });
  }

  const order = {
    id: 'ORD-' + Date.now(),
    items,
    email,
    total,
    donation,
    status: 'pending_payment',
    createdAt: new Date(),
    paymentUrl: null  // Będzie wypełnione po Przelewy24
  };

  orders.push(order);

  // TODO: Integracja z Przelewy24 API
  res.json({
    success: true,
    orderId: order.id,
    message: 'Zamówienie utworzone. Proszę przejść do płatności.',
    redirectUrl: '#'  // Po integracji Przelewy24
  });
});

// Register user
app.post('/api/auth/register', (req, res) => {
  const { email, password, name } = req.body;

  if (users.find(u => u.email === email)) {
    return res.status(400).json({ error: 'Email już istnieje' });
  }

  const user = {
    id: 'USER-' + Date.now(),
    email,
    name,
    password,  // TODO: Hash password!
    createdAt: new Date()
  };

  users.push(user);
  res.json({ success: true, userId: user.id });
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    return res.status(401).json({ error: 'Email lub hasło nieprawidłowe' });
  }

  res.json({ success: true, userId: user.id, email: user.email });
});

// Get user orders
app.get('/api/orders/:userId', (req, res) => {
  const userOrders = orders.filter(o => o.email === req.params.userId);
  res.json(userOrders);
});

// Webhook dla Przelewy24 (placeholder)
app.post('/api/przelewy24/webhook', (req, res) => {
  const { orderId, status } = req.body;
  const order = orders.find(o => o.id === orderId);

  if (order) {
    order.status = status === 'success' ? 'paid' : 'failed';
  }

  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📝 Frontend: http://localhost:3000`);
  console.log(`🔌 API: http://localhost:${PORT}`);
});
