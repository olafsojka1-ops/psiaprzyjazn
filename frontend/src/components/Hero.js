import React from 'react';
import './Hero.css';

export default function Hero() {
  return (
    <section className="hero">
      <div className="container hero-content">
        <h2>Każdy zakup = pomoc dla psów</h2>
        <p>10% z każdego Twojego zakupu trafia bezpośrednio do schroniska Ciapkowo 🐕</p>
        <div className="hero-stats">
          <div className="stat">
            <span className="number">✓</span>
            <span className="label">Już pomogliśmy 247 psom</span>
          </div>
        </div>
        <button className="cta-button">Zacznij kupować</button>
      </div>
    </section>
  );
}
