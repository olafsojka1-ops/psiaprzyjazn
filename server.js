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

// API Routes
app.get('/api/products', (req, res) => {
  res.json(products);
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).json({ error: 'Produkt nie znaleziony' });
  res.json(product);
});

app.post('/api/orders', (req, res) => {
  const { items, total, donation } = req.body;
  const order = {
    id: Date.now(),
    items,
    total,
    donation,
    timestamp: new Date(),
    status: 'pending'
  };
  res.json(order);
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
