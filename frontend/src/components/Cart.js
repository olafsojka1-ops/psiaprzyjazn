import React from 'react';
import './Cart.css';

export default function Cart({ items, onUpdateQty, onRemove }) {
  const total = items.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const donation = items.reduce((sum, item) => sum + (item.donation * item.qty), 0);

  if (items.length === 0) {
    return (
      <div className="cart-empty">
        <div className="container">
          <h3>Twój koszyk jest pusty</h3>
          <p>Dodaj produkty aby zacząć</p>
        </div>
      </div>
    );
  }

  return (
    <div className="cart">
      <div className="container cart-content">
        <h3>Koszyk ({items.length})</h3>

        <div className="cart-items">
          {items.map(item => (
            <div key={item.id} className="cart-item">
              <img src={item.image} alt={item.name} />
              <div className="item-details">
                <h4>{item.name}</h4>
                <p>{item.price.toFixed(2)} zł</p>
              </div>
              <div className="item-controls">
                <button onClick={() => onUpdateQty(item.id, item.qty - 1)}>-</button>
                <span>{item.qty}</span>
                <button onClick={() => onUpdateQty(item.id, item.qty + 1)}>+</button>
              </div>
              <div className="item-subtotal">
                {(item.price * item.qty).toFixed(2)} zł
              </div>
              <button className="remove-btn" onClick={() => onRemove(item.id)}>✕</button>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <div className="summary-row">
            <span>Suma:</span>
            <strong>{total.toFixed(2)} zł</strong>
          </div>
          <div className="summary-row donation">
            <span>Dla schroniska:</span>
            <strong style={{ color: '#00c853' }}>+{donation.toFixed(2)} zł</strong>
          </div>
          <div className="summary-row total">
            <span>Do zapłaty:</span>
            <strong>{total.toFixed(2)} zł</strong>
          </div>
          <button className="checkout-btn">Przejdź do płatności</button>
        </div>
      </div>
    </div>
  );
}
