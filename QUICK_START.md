# ⚡ Quick Start Guide

## Uruchomienie lokalnie (5 minut)

### 1. Instalacja
```bash
cd psia-przyjazn
npm install
cd frontend && npm install && cd ..
```

### 2. Start dev serwera
```bash
npm run dev
```

Będzie uruchomione:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

### 3. Gotowe! 🎉

---

## Struktura projektu

```
psia-przyjazn/
├── frontend/               # React app
│   ├── src/
│   │   ├── components/     # React komponenty
│   │   ├── App.js
│   │   └── index.js
│   ├── public/
│   └── package.json
├── server.js               # Express backend
├── package.json            # Root dependencies
├── .env                    # Config
└── README.md               # Info
```

---

## Dodawanie nowych produktów

Edytuj `server.js` i zaktualizuj tablicę `products`:

```javascript
const products = [
  {
    id: 1,
    name: 'Nazwa produktu',
    price: 49.99,
    image: 'https://link-do-zdjecia.jpg',
    description: 'Opis produktu',
    donation: 5.00  // 10% z ceny
  },
  // ...
];
```

---

## Zmiana cen

Edytuj `server.js` → tablica `products` → zmień wartość `price`

---

## Integracja Przelewy24

W pliku `server.js` szukaj komentarza `TODO: Integracja z Przelewy24 API`

Dokumentacja: https://przelewy24.pl/en/developers

---

## FAQ

**Q: Jak zmienić kolor strony?**
A: Edytuj CSS w `frontend/src/components/` - główny kolor to `#0052CC` (niebieski)

**Q: Jak dodać nową stronę?**
A: Stwórz nowy komponent w `frontend/src/components/` i dodaj route w `App.js`

**Q: Problemy z portem?**
A: Zmień `PORT` w `.env` na inny (np. 5001)

---

Powodzenia! 🐾

Pytania? Otwórz GitHub issue lub email: olaf.sojka.1@gmail.com
