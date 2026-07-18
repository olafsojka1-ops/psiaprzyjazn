import React from 'react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <h4>Psia Przyjaźń</h4>
            <p>Sklep z sercem dla psów. 10% z każdego zakupu trafia do schroniska.</p>
          </div>
          <div className="footer-section">
            <h4>O nas</h4>
            <ul>
              <li><a href="#mission">Nasza misja</a></li>
              <li><a href="#products">Produkty</a></li>
              <li><a href="#contact">Kontakt</a></li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Schronisko Ciapkowo</h4>
            <p>Wspieramy zwierzęta w potrzebie</p>
            <p>PL 61 1090 2047 0000 4002 0124 3568</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 Psia Przyjaźń. Wspieramy schronisko Ciapkowo 🐾</p>
        </div>
      </div>
    </footer>
  );
}
