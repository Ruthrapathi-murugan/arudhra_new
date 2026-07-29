import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../store/CartContext.jsx";

export default function ProductCard({ product, index = 0 }) {
  const { addToCart } = useCart();
  const discount = product.mrp > product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;

  const cardStyle = {
    animationDelay: `${index * 50}ms`
  };

  return (
    <article className="product-card" style={cardStyle}>
      {discount > 0 && <span className="discount-badge">{discount}% OFF</span>}
      <Link to={`/product/${product.slug}`} className="product-image">
        <img src={product.image} alt={product.name} />
      </Link>
      <div className="product-body">
        <Link to={`/product/${product.slug}`} className="product-title">{product.name}</Link>
        <p className="rating">{"★".repeat(Math.round(product.rating))}<span> ({product.numReviews || 18})</span></p>
        <div className="price-row">
          <strong>₹{product.price.toLocaleString("en-IN")}</strong>
          {product.mrp > product.price && <span>₹{product.mrp.toLocaleString("en-IN")}</span>}
        </div>
        <small>{product.stock > 0 ? "In stock" : "Out of stock"}</small>
        <button onClick={() => addToCart(product)} disabled={product.stock < 1}>Add to Cart</button>
      </div>
    </article>
  );
}
