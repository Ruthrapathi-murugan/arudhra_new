import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../store/CartContext.jsx";
import { api } from "../api.js";
import { Tag } from "lucide-react";

export default function Cart() {
  const { items, removeFromCart, subtotal, totalItems, updateQuantity } = useCart();
  const [couponCode, setCouponCode] = useState("");
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);

  // Clear discounts if subtotal changes
  useEffect(() => {
    setDiscountAmount(0);
    setCouponSuccess("");
    setCouponError("");
    sessionStorage.removeItem("discountAmount");
    sessionStorage.removeItem("appliedCoupon");
  }, [subtotal]);

  async function handleApplyCoupon(e) {
    e.preventDefault();
    setCouponError("");
    setCouponSuccess("");
    if (!couponCode.trim()) return;

    try {
      const data = await api("/coupons/validate", {
        method: "POST",
        body: { code: couponCode, totalPrice: subtotal }
      });
      
      let discount = 0;
      if (data.discountType === "flat") {
        discount = data.value;
      } else {
        discount = Math.round(subtotal * (data.value / 100));
      }

      setDiscountAmount(discount);
      setCouponSuccess(`Coupon "${data.code}" applied successfully!`);
      sessionStorage.setItem("discountAmount", discount.toString());
      sessionStorage.setItem("appliedCoupon", data.code);
    } catch (err) {
      setCouponError(err.message || "Invalid coupon code");
      setDiscountAmount(0);
    }
  }

  const gst = Math.round(subtotal * 0.18);
  const shipping = subtotal > 999 ? 0 : 49;
  const total = Math.max(0, subtotal + gst + shipping - discountAmount);

  if (!items.length) {
    return (
      <div className="empty-state">
        <h1>Your cart is empty</h1>
        <Link to="/shop">Browse Shop Products</Link>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <section className="cart-list">
        <h1>Shopping Cart ({totalItems} items)</h1>
        {items.map((item) => (
          <article className="cart-row" key={item._id}>
            <img src={item.image} alt={item.name} />
            <div>
              <h2>{item.name}</h2>
              <p style={{ fontWeight: 700, color: "white" }}>₹{item.price.toLocaleString("en-IN")}</p>
              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", marginTop: "10px" }}>
                Quantity:
                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(event) => updateQuantity(item._id, event.target.value)}
                  style={{ width: "60px", padding: "4px", fontSize: "13px" }}
                />
              </label>
              <button className="link-button" onClick={() => removeFromCart(item._id)}>Remove Item</button>
            </div>
          </article>
        ))}
      </section>

      <aside className="summary-box" style={{ height: "fit-content", display: "grid", gap: "16px" }}>
        <h2 style={{ fontSize: "20px", fontWeight: 800, borderBottom: "1px solid var(--border-color)", paddingBottom: "10px", margin: 0 }}>Order Summary</h2>
        
        {/* Pricing Breakdown */}
        <div style={{ display: "grid", gap: "8px", fontSize: "14px", color: "var(--text-secondary)" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Subtotal:</span>
            <span style={{ color: "white" }}>₹{subtotal.toLocaleString("en-IN")}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>GST Tax (18%):</span>
            <span style={{ color: "white" }}>₹{gst.toLocaleString("en-IN")}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Delivery:</span>
            <span style={{ color: shipping === 0 ? "#10b981" : "white" }}>
              {shipping === 0 ? "FREE" : `₹${shipping}`}
            </span>
          </div>
          {discountAmount > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", color: "#f43f5e" }}>
              <span>Coupon Discount:</span>
              <span>-₹{discountAmount.toLocaleString("en-IN")}</span>
            </div>
          )}
          <hr style={{ border: 0, borderTop: "1px solid var(--border-color)", margin: "8px 0" }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "18px", fontWeight: 800, color: "white" }}>
            <span>Total Price:</span>
            <span style={{ color: "var(--accent-gold)" }}>₹{total.toLocaleString("en-IN")}</span>
          </div>
        </div>

        {/* Promo code entry */}
        <form onSubmit={handleApplyCoupon} style={{ display: "grid", gap: "8px", borderTop: "1px solid var(--border-color)", paddingTop: "14px" }}>
          <label style={{ fontSize: "12px", display: "flex", alignItems: "center", gap: "4px" }}>
            <Tag size={12} /> Apply Promo Code
          </label>
          <div style={{ display: "flex", gap: "8px" }}>
            <input 
              type="text" 
              value={couponCode} 
              onChange={(e) => setCouponCode(e.target.value)} 
              placeholder="e.g. WELCOME50" 
              style={{ padding: "8px", fontSize: "13px", background: "var(--bg-app)", color: "white", border: "1px solid var(--border-color)", borderRadius: "4px", width: "100%" }}
            />
            <button type="submit" className="secondary-button" style={{ padding: "8px 12px", width: "auto", fontSize: "13px", borderRadius: "4px" }}>
              Apply
            </button>
          </div>
          {couponError && <p className="form-error" style={{ margin: 0, fontSize: "11px" }}>{couponError}</p>}
          {couponSuccess && <p style={{ color: "#10b981", margin: 0, fontSize: "11px" }}>{couponSuccess}</p>}
        </form>

        <Link to="/checkout" style={{ display: "block", marginTop: "10px" }}>Proceed to Buy</Link>
      </aside>
    </div>
  );
}
