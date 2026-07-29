import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.js";
import { useCart } from "../store/CartContext.jsx";
import { useAuth } from "../store/AuthContext.jsx";
import { Heart, Share2, Star, Calendar, ShieldCheck, Check } from "lucide-react";

export default function ProductDetails() {
  const { slug } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();
  
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState("");
  const [wishlisted, setWishlisted] = useState(false);
  const [error, setError] = useState("");

  // Variant choices state
  const [chosenSize, setChosenSize] = useState("");
  const [chosenColor, setChosenColor] = useState("");

  // Reviews states
  const [reviews, setReviews] = useState([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewMsg, setReviewMsg] = useState("");
  const [reviewErr, setReviewErr] = useState("");
  const [canReview, setCanReview] = useState(false);

  // Share tooltip
  const [showShareTooltip, setShowShareTooltip] = useState(false);

  useEffect(() => {
    fetchProductDetails();
  }, [slug]);

  async function fetchProductDetails() {
    setError("");
    try {
      const data = await api(`/products/${slug}`);
      setProduct(data);
      setActiveImage(data.image);
      
      // Auto-select variants if present
      if (data.variants?.sizes?.length > 0) setChosenSize(data.variants.sizes[0]);
      if (data.variants?.colors?.length > 0) setChosenColor(data.variants.colors[0]);

      // Fetch reviews
      const revs = await api(`/reviews/product/${data._id}`);
      setReviews(revs);

      // Check wishlist and review status
      if (user) {
        const profile = await api("/auth/profile");
        const list = profile.wishlist || [];
        setWishlisted(list.includes(data._id));

        try {
          const check = await api(`/reviews/product/${data._id}/can-review`);
          setCanReview(check.canReview);
        } catch (checkErr) {
          setCanReview(false);
        }
      }
    } catch (err) {
      setError(err.message || "Failed to load product");
    }
  }

  // Toggle Wishlist
  async function handleToggleWishlist() {
    if (!user) {
      setError("Please login to manage your wishlist.");
      return;
    }
    try {
      if (wishlisted) {
        await api(`/auth/wishlist/${product._id}`, { method: "DELETE" });
        setWishlisted(false);
      } else {
        await api(`/auth/wishlist/${product._id}`, { method: "POST" });
        setWishlisted(true);
      }
    } catch {}
  }

  // Submit Review
  async function handleReviewSubmit(e) {
    e.preventDefault();
    setReviewMsg("");
    setReviewErr("");

    if (!user) {
      setReviewErr("Please login to write a review.");
      return;
    }

    try {
      const created = await api(`/reviews/product/${product._id}`, {
        method: "POST",
        body: { rating: reviewRating, comment: reviewComment }
      });
      setReviewMsg("Review submitted successfully! Refreshing average ratings...");
      setReviewComment("");
      setReviewRating(5);
      
      // Refresh details
      fetchProductDetails();
    } catch (err) {
      setReviewErr(err.message || "Failed to submit review");
    }
  }

  function handleShareClick() {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setShowShareTooltip(true);
    setTimeout(() => setShowShareTooltip(false), 2000);
  }

  if (error) return <div className="page"><p className="notice error">{error}</p></div>;
  if (!product) return <div className="page"><p className="notice">Loading product details...</p></div>;

  const imagesList = product.multipleImages && product.multipleImages.length > 0
    ? [product.image, ...product.multipleImages]
    : [product.image];

  const discount = product.mrp > product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;

  return (
    <div className="detail-page">
      
      {/* Product Image Column */}
      <div style={{ display: "grid", gap: "14px", height: "fit-content" }}>
        <img className="detail-image" src={activeImage} alt={product.name} />
        
        {/* Multi Image Selectors */}
        {imagesList.length > 1 && (
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            {imagesList.map((img, idx) => (
              <img 
                key={idx}
                src={img} 
                alt="thumb" 
                onClick={() => setActiveImage(img)}
                style={{
                  width: "60px",
                  height: "60px",
                  objectFit: "cover",
                  borderRadius: "6px",
                  border: activeImage === img ? "2px solid var(--primary)" : "1px solid var(--border-color)",
                  cursor: "pointer",
                  opacity: activeImage === img ? 1 : 0.7
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Main product Info */}
      <section className="detail-info" style={{ display: "grid", gap: "12px", alignContent: "start" }}>
        <div style={{ display: "flex", justifyBetween: "space-between", alignItems: "start", gap: "20px" }}>
          <Link to="/shop" className="back-link">&larr; Back to catalog</Link>
          
          {/* Wishlist and Share */}
          <div style={{ marginLeft: "auto", display: "flex", gap: "10px", position: "relative" }}>
            <button 
              onClick={handleToggleWishlist} 
              style={{ background: "transparent", border: "1px solid var(--border-color)", borderRadius: "50%", width: "36px", height: "36px", display: "grid", placeItems: "center", color: wishlisted ? "#f43f5e" : "var(--text-secondary)", padding: 0 }}
              aria-label="Toggle wishlist"
            >
              <Heart size={16} fill={wishlisted ? "#f43f5e" : "none"} />
            </button>
            <button 
              onClick={handleShareClick}
              style={{ background: "transparent", border: "1px solid var(--border-color)", borderRadius: "50%", width: "36px", height: "36px", display: "grid", placeItems: "center", color: "var(--text-secondary)", padding: 0 }}
              aria-label="Share product link"
            >
              <Share2 size={16} />
            </button>
            {showShareTooltip && (
              <span style={{ position: "absolute", bottom: "-30px", right: 0, background: "var(--bg-surface-elevated)", color: "white", fontSize: "11px", padding: "4px 8px", borderRadius: "4px", border: "1px solid var(--border-color)", whiteSpace: "nowrap" }}>
                Link Copied!
              </span>
            )}
          </div>
        </div>

        <h1 style={{ margin: "6px 0", fontSize: "26px", color: "white" }}>{product.name}</h1>
        
        {/* Rating Row */}
        <p className="rating" style={{ fontSize: "15px" }}>
          {"★".repeat(Math.round(product.rating))}
          {"☆".repeat(5 - Math.round(product.rating))}
          <span style={{ fontSize: "12px", color: "var(--text-secondary)", marginLeft: "6px" }}>
            ({product.rating.toFixed(1)} / 5 from {product.numReviews} ratings)
          </span>
        </p>

        <hr style={{ border: 0, borderTop: "1px solid var(--border-color)", margin: "8px 0" }} />

        {/* Price layout */}
        <div className="price-row" style={{ gap: "12px", alignItems: "center" }}>
          <span className="detail-price">₹{product.price.toLocaleString("en-IN")}</span>
          {product.mrp > product.price && (
            <>
              <span className="mrp" style={{ fontSize: "16px", textDecoration: "line-through", color: "var(--text-muted)" }}>
                M.R.P. ₹{product.mrp.toLocaleString("en-IN")}
              </span>
              <em style={{ fontStyle: "normal", color: "var(--secondary)", background: "rgba(244, 63, 94, 0.1)", border: "1px solid rgba(244, 63, 94, 0.2)", padding: "2px 8px", borderRadius: "6px", fontSize: "13px", fontWeight: 700 }}>
                {discount}% off
              </em>
            </>
          )}
        </div>

        {/* GST included label */}
        <small style={{ color: "var(--text-muted)" }}>
          Inclusive of GST ({product.gstPercentage || 18}%) + Local Store Guarantee
        </small>

        <p style={{ lineHeight: "1.7", color: "var(--text-secondary)" }}>{product.description}</p>

        {/* Specs Table */}
        <div style={{ marginTop: "14px" }}>
          <h3 style={{ color: "white", marginBottom: "8px" }}>Specifications</h3>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
            <tbody>
              <tr>
                <td style={{ padding: "6px 0", borderBottom: "1px solid var(--border-color)", color: "var(--text-muted)", width: "140px" }}>Brand</td>
                <td style={{ padding: "6px 0", borderBottom: "1px solid var(--border-color)", color: "white" }}>{product.brand}</td>
              </tr>
              <tr>
                <td style={{ padding: "6px 0", borderBottom: "1px solid var(--border-color)", color: "var(--text-muted)" }}>Category</td>
                <td style={{ padding: "6px 0", borderBottom: "1px solid var(--border-color)", color: "white" }}>{product.category}</td>
              </tr>
              {product.sku && (
                <tr>
                  <td style={{ padding: "6px 0", borderBottom: "1px solid var(--border-color)", color: "var(--text-muted)" }}>SKU code</td>
                  <td style={{ padding: "6px 0", borderBottom: "1px solid var(--border-color)", color: "white" }}>{product.sku}</td>
                </tr>
              )}
              {product.variants?.weight && (
                <tr>
                  <td style={{ padding: "6px 0", borderBottom: "1px solid var(--border-color)", color: "var(--text-muted)" }}>Shipping Weight</td>
                  <td style={{ padding: "6px 0", borderBottom: "1px solid var(--border-color)", color: "white" }}>{product.variants.weight}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <hr style={{ border: 0, borderTop: "1px solid var(--border-color)", margin: "14px 0" }} />

        {/* Reviews Sub-section */}
        <div>
          <h2 style={{ fontSize: "20px", color: "white", marginBottom: "14px" }}>Customer Reviews</h2>

          {/* Form */}
          {user ? (
            canReview ? (
              <form onSubmit={handleReviewSubmit} style={{ display: "grid", gap: "10px", background: "var(--bg-app)", padding: "16px", borderRadius: "8px", border: "1px solid var(--border-color)", marginBottom: "16px" }}>
                <strong style={{ color: "white", fontSize: "14px" }}>Write a Product Review</strong>
                {reviewErr && <p className="form-error">{reviewErr}</p>}
                {reviewMsg && <p style={{ color: "#10b981", fontSize: "13px" }}>{reviewMsg}</p>}
                
                <div style={{ display: "flex", gap: "8px", alignItems: "center", fontSize: "14px" }}>
                  <span>Rating:</span>
                  <select value={reviewRating} onChange={(e) => setReviewRating(Number(e.target.value))} style={{ background: "var(--bg-surface)", color: "white", border: "1px solid var(--border-color)", padding: "4px" }}>
                    {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
                  </select>
                </div>

                <textarea 
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your experience using this product..." 
                  rows={2}
                  required
                  style={{ background: "var(--bg-surface)", color: "white", border: "1px solid var(--border-color)", padding: "8px", fontSize: "13px", borderRadius: "4px" }}
                />
                <button type="submit" className="secondary-button" style={{ width: "fit-content", padding: "6px 14px", fontSize: "12px" }}>
                  Submit Review
                </button>
              </form>
            ) : (
              <p style={{ color: "var(--text-muted)", fontSize: "13px", padding: "12px", background: "var(--bg-surface)", borderRadius: "6px", border: "1px solid var(--border-color)", marginBottom: "16px" }}>
                🔒 Only customers who purchased this product can leave a review.
              </p>
            )
          ) : (
            <p style={{ color: "var(--text-muted)", fontSize: "12px" }}>Please <Link to="/login" style={{ color: "var(--primary)", textDecoration: "underline" }}>login</Link> to write a customer review.</p>
          )}

          {/* List */}
          <div style={{ display: "grid", gap: "14px" }}>
            {reviews.length === 0 ? (
              <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>No reviews written yet. Be the first to review this product!</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev._id} style={{ borderBottom: "1px solid var(--border-color)", paddingBottom: "10px" }}>
                  <div style={{ display: "flex", justifyBetween: "space-between", alignItems: "center" }}>
                    <strong style={{ color: "white", fontSize: "13px" }}>{rev.userName}</strong>
                    <span style={{ color: "var(--accent-gold)", fontSize: "12px", marginLeft: "auto" }}>
                      {"★".repeat(rev.rating)}
                      {"☆".repeat(5 - rev.rating)}
                    </span>
                  </div>
                  <p style={{ margin: "4px 0", fontSize: "13px", color: "var(--text-secondary)" }}>{rev.comment}</p>
                  {rev.adminReply && (
                    <div style={{ background: "rgba(255, 255, 255, 0.02)", padding: "8px 12px", borderRadius: "6px", marginTop: "6px", fontSize: "12px", borderLeft: "3px solid var(--primary)" }}>
                      <strong style={{ color: "var(--primary)", display: "block" }}>Aarudhra Store Reply:</strong>
                      <span style={{ color: "var(--text-secondary)" }}>{rev.adminReply}</span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

      </section>

      {/* Right Side purchase panel box */}
      <aside className="buy-box" style={{ height: "fit-content", display: "grid", gap: "16px" }}>
        <strong style={{ fontSize: "28px", color: "white" }}>₹{product.price.toLocaleString("en-IN")}</strong>
        
        {/* Availability */}
        <div>
          <span className={product.stock > 0 ? "stock-ok" : "stock-out"}>
            {product.stock > 0 ? "In stock" : "Out of stock"}
          </span>
          {product.stock > 0 && product.stock <= 5 && (
            <span style={{ color: "var(--secondary)", fontSize: "11px", display: "block", marginTop: "4px" }}>
              Only {product.stock} items left in inventory!
            </span>
          )}
        </div>

        {/* Estimated delivery date */}
        <div style={{ fontSize: "13px", color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: "6px" }}>
          <Calendar size={16} style={{ color: "var(--primary)" }} />
          <span>
            Delivery expected: <strong>4 Days</strong>
          </span>
        </div>

        {/* Variant Selectors */}
        {product.variants?.sizes?.length > 0 && (
          <label style={{ fontSize: "13px" }}>
            Select Size
            <select value={chosenSize} onChange={(e) => setChosenSize(e.target.value)} style={{ padding: "8px", background: "var(--bg-app)", color: "white", fontSize: "13px", border: "1px solid var(--border-color)" }}>
              {product.variants.sizes.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
        )}

        {product.variants?.colors?.length > 0 && (
          <label style={{ fontSize: "13px" }}>
            Select Color
            <select value={chosenColor} onChange={(e) => setChosenColor(e.target.value)} style={{ padding: "8px", background: "var(--bg-app)", color: "white", fontSize: "13px", border: "1px solid var(--border-color)" }}>
              {product.variants.colors.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
        )}

        {/* Quantity */}
        <label style={{ fontSize: "13px" }}>
          Qty
          <select value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} style={{ padding: "8px", background: "var(--bg-app)", color: "white", fontSize: "13px", border: "1px solid var(--border-color)" }}>
            {[1, 2, 3, 4, 5].map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>

        {/* Actions buttons */}
        <button onClick={() => addToCart(product, quantity)} disabled={product.stock < 1}>
          Add to Cart
        </button>
        <Link 
          className="secondary-button" 
          to="/checkout" 
          onClick={() => addToCart(product, quantity)}
          style={{ pointerEvents: product.stock < 1 ? "none" : "auto", opacity: product.stock < 1 ? 0.6 : 1 }}
        >
          Buy Now
        </Link>

        <div style={{ fontSize: "11px", color: "var(--text-muted)", display: "flex", alignItems: "center", justifyContent: "center", gap: "4px", borderTop: "1px solid var(--border-color)", paddingTop: "12px", marginTop: "4px" }}>
          <ShieldCheck size={14} style={{ color: "#10b981" }} /> Secure Checkout Guaranteed
        </div>
      </aside>

    </div>
  );
}
