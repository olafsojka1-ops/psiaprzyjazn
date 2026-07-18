import React, { useState } from 'react';
import './Checkout.css';

export default function Checkout({ items, total, donation, onBack }) {
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    phone: '',
    address: '',
    city: '',
    zip: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          email: formData.email,
          total,
          donation
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(true);
        setTimeout(() => {
          alert('Zamówienie utworzone! Przejdź do płatności.');
          onBack();
        }, 2000);
      }
    } catch (error) {
      alert('Błąd przy zamawianiu: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="checkout-success">
        <h3>✓ Zamówienie utworzone!</h3>
        <p>Poczekaj na przekierowanie do płatności...</p>
      </div>
    );
  }

  return (
    <div className="checkout">
      <div className="container checkout-content">
        <button className="back-btn" onClick={onBack}>← Wróć do koszyka</button>

        <div className="checkout-grid">
          <div className="checkout-form">
            <h3>Dane dostawy</h3>
            <form onSubmit={handleSubmit}>
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="name"
                placeholder="Imię i nazwisko"
                value={formData.name}
                onChange={handleChange}
                required
              />
              <input
                type="tel"
                name="phone"
                placeholder="Telefon"
                value={formData.phone}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="address"
                placeholder="Adres"
                value={formData.address}
                onChange={handleChange}
                required
              />
              <div className="form-row">
                <input
                  type="text"
                  name="city"
                  placeholder="Miasto"
                  value={formData.city}
                  onChange={handleChange}
                  required
                />
                <input
                  type="text"
                  name="zip"
                  placeholder="Kod pocztowy"
                  value={formData.zip}
                  onChange={handleChange}
                  required
                />
              </div>
              <button
                type="submit"
                className="submit-btn"
                disabled={loading}
              >
                {loading ? 'Przetwarzanie...' : 'Przejdź do płatności'}
              </button>
            </form>
          </div>

          <div className="checkout-summary">
            <h3>Podsumowanie</h3>
            <div className="summary-items">
              {items.map(item => (
                <div key={item.id} className="summary-item">
                  <span>{item.name} x{item.qty}</span>
                  <span>{(item.price * item.qty).toFixed(2)} zł</span>
                </div>
              ))}
            </div>
            <div className="summary-divider"></div>
            <div className="summary-total">
              <span>Razem:</span>
              <span>{total.toFixed(2)} zł</span>
            </div>
            <div className="summary-donation">
              <span>🐾 Dla schroniska:</span>
              <span style={{ color: '#00c853' }}>+{donation.toFixed(2)} zł</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
