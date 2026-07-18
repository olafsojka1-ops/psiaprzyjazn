import React from 'react';
import './DonationSection.css';

export default function DonationSection() {
  return (
    <section className="donation-section">
      <div className="container">
        <h3>Wspierają nas直接</h3>
        <p>Chcesz pomóc bezpośrednio? Wyślij darowiznę na konto schroniska Ciapkowo</p>
        <div className="donation-info">
          <div className="donation-card">
            <h4>Schronisko Ciapkowo</h4>
            <p className="account">PL 61 1090 2047 0000 4002 0124 3568</p>
            <p className="description">10 posiłków za każdą darowiznę</p>
            <button className="donation-btn">Skopiuj numer konta</button>
          </div>
        </div>
      </div>
    </section>
  );
}
