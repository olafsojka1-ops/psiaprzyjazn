import React from 'react';
import './Header.css';

export default function Header({ cartCount, onCartClick }) {
  return (
    <header className="header">
      <div className="container header-content">
        <div className="logo">
          <span className="paw">🐾</span>
          <h1>Psia Przyjaźń</h1>
        </div>
        <nav className="nav">
          <button className="nav-item">Produkty</button>
          <button className="nav-item">O nas</button>
          <button className="nav-item cart-btn" onClick={onCartClick}>
            🛒 Koszyk ({cartCount})
          </button>
        </nav>
      </div>
    </header>
  );
}
