import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { Tag, Sparkles, AlertCircle } from "lucide-react";
import ProductCard from "../components/ProductCard.jsx";

export default function Offers() {
  const [offerProducts, setOfferProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState("");

  const coupons = [
    { code: "WELCOME50", description: "Get ₹50 flat discount on your welcome purchase!", min: "₹200 minimum purchase" },
    { code: "FESTIVAL15", description: "Enjoy 15% discount on all festival school and home orders!", min: "₹500 minimum purchase" },
    { code: "AARUDHRA10", description: "Save 10% on pooja brass diyas, study stationeries & kitchen grids!", min: "₹100 minimum purchase" }
  ];

  useEffect(() => {
    setLoading(true);
    api("/products?badge=isOffer")
      .then(setOfferProducts)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function copyToClipboard(code) {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(""), 2000);
  }

  return (
    <div className="page" style={{ display: "grid", gap: "28px" }}>
      {/* Promo banner */}
      <section className="hero-slider" style={{ height: "240px", width: "100%", left: 0, transform: "none", borderRadius: "12px", margin: 0 }}>
        <article className="hero-slide" style={{ padding: "40px" }}>
          <img src="https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1200&q=80" alt="Offers banner" />
          <div className="hero-content">
            <p><Sparkles size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: "6px" }} /> Special Promo</p>
            <h1 style={{ fontSize: "32px", margin: "6px 0 10px" }}>Festival & Coupon Bonanzas!</h1>
            <span style={{ fontSize: "13px" }}>Palani Local Express Deliveries available on all appliances.</span>
          </div>
        </article>
      </section>

      {/* Coupons Section */}
      <section className="deal-band" style={{ margin: 0, padding: "24px" }}>
        <h2>Active Coupon Codes</h2>
        <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "4px" }}>
          Copy these codes and enter them during checkout to apply discounts.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px", marginTop: "20px" }}>
          {coupons.map((coupon) => (
            <div 
              key={coupon.code} 
              style={{ background: "rgba(99, 102, 241, 0.04)", border: "1px dashed var(--primary)", borderRadius: "12px", padding: "20px", display: "grid", gap: "12px", position: "relative", overflow: "hidden" }}
            >
              <div style={{ display: "flex", justifyBetween: "space-between", alignItems: "center", gap: "10px" }}>
                <span style={{ display: "flex", alignItems: "center", gap: "6px", fontFamily: "var(--font-heading)", fontWeight: 800, color: "var(--accent-gold)", fontSize: "20px" }}>
                  <Tag size={18} /> {coupon.code}
                </span>
                <button 
                  onClick={() => copyToClipboard(coupon.code)}
                  style={{ background: "var(--primary-gradient)", color: "white", padding: "6px 14px", borderRadius: "20px", fontSize: "11px", marginLeft: "auto", fontWeight: 700 }}
                >
                  {copiedCode === coupon.code ? "Copied!" : "Copy Code"}
                </button>
              </div>
              <p style={{ margin: 0, fontSize: "13px", color: "var(--text-primary)" }}>{coupon.description}</p>
              <small style={{ color: "var(--text-muted)", fontSize: "11px", display: "flex", alignItems: "center", gap: "4px" }}>
                <AlertCircle size={12} /> {coupon.min}
              </small>
            </div>
          ))}
        </div>
      </section>

      {/* Offers Product Grid */}
      <section className="content-section" style={{ margin: 0, padding: "24px" }}>
        <div className="section-heading">
          <h2>Flash Sales / Offer Products</h2>
          <span>{offerProducts.length} Items</span>
        </div>

        {loading && <p className="notice">Loading today's deals...</p>}
        {!loading && !offerProducts.length && (
          <p className="notice" style={{ textAlign: "center" }}>
            No products are currently discounted. Checkout our <Link to="/shop" style={{ color: "var(--primary)", textDecoration: "underline" }}>Shop catalog</Link> for daily needs!
          </p>
        )}

        <div className="product-grid grid-4-cols">
          {offerProducts.map((product, index) => (
            <ProductCard key={product._id} product={product} index={index} />
          ))}
        </div>
      </section>
    </div>
  );
}
