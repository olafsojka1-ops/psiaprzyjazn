import React from 'react';
import './ProductGrid.css';

export default function ProductGrid({ products, onAddToCart }) {
  return (
    <section className="products">
      <div className="container">
        <h3>Nasze produkty</h3>
        <div className="grid">
          {products.map(product => (
            <div key={product.id} className="product-card">
              <div className="product-image">
                <img src={product.image} alt={product.name} />
                <div className="donation-badge">+{product.donation.toFixed(2)} zł dla psów</div>
              </div>
              <div className="product-info">
                <h4>{product.name}</h4>
                <p>{product.description}</p>
                <div className="product-footer">
                  <span className="price">{product.price.toFixed(2)} zł</span>
                  <button
                    className="add-btn"
                    onClick={() => onAddToCart(product)}
                  >
                    Dodaj do koszyka
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
