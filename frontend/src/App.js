import React, { useState, useEffect } from 'react';
import './App.css';
import Header from './components/Header';
import Hero from './components/Hero';
import ProductGrid from './components/ProductGrid';
import DonationSection from './components/DonationSection';
import Footer from './components/Footer';
import Cart from './components/Cart';

function App() {
  const [products, setProducts] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock products - w produkcji byśmy pobierali z API
    const mockProducts = [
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
    setProducts(mockProducts);
    setLoading(false);
  }, []);

  const addToCart = (product) => {
    const existing = cartItems.find(item => item.id === product.id);
    if (existing) {
      setCartItems(cartItems.map(item =>
        item.id === product.id ? { ...item, qty: item.qty + 1 } : item
      ));
    } else {
      setCartItems([...cartItems, { ...product, qty: 1 }]);
    }
  };

  const removeFromCart = (id) => {
    setCartItems(cartItems.filter(item => item.id !== id));
  };

  const updateQty = (id, qty) => {
    if (qty <= 0) {
      removeFromCart(id);
    } else {
      setCartItems(cartItems.map(item =>
        item.id === id ? { ...item, qty } : item
      ));
    }
  };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Ładowanie...</div>;

  return (
    <div className="App">
      <Header cartCount={cartItems.length} onCartClick={() => setShowCart(!showCart)} />
      {showCart ? (
        <Cart items={cartItems} onUpdateQty={updateQty} onRemove={removeFromCart} />
      ) : (
        <>
          <Hero />
          <ProductGrid products={products} onAddToCart={addToCart} />
          <DonationSection />
        </>
      )}
      <Footer />
    </div>
  );
}

export default App;
