import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useCart } from "../store/CartContext.jsx";
import { CreditCard, ShieldCheck } from "lucide-react";

export default function Checkout() {
  const navigate = useNavigate();
  const { items, subtotal, clearCart, replaceCart } = useCart();
  
  // Profile / Address Book states
  const [profile, setProfile] = useState(null);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  
  // Custom Address Forms
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");

  // Billing address state
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [billName, setBillName] = useState("");
  const [billPhone, setBillPhone] = useState("");
  const [billAddress, setBillAddress] = useState("");
  const [billCity, setBillCity] = useState("");
  const [billPincode, setBillPincode] = useState("");

  // Payment States
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Saved discount attributes
  const discountAmount = Number(sessionStorage.getItem("discountAmount") || "0");
  const appliedCoupon = sessionStorage.getItem("appliedCoupon") || "";

  useEffect(() => {
    fetchProfileDetails();
  }, []);

  async function fetchProfileDetails() {
    try {
      const data = await api("/auth/profile");
      setProfile(data);
      setSavedAddresses(data.addresses || []);
      
      // Auto-select first saved address if available
      if (data.addresses && data.addresses.length > 0) {
        setSelectedAddressId(data.addresses[0]._id);
        applySavedAddress(data.addresses[0]);
      } else {
        // Fallback to primary profile info
        setFullName(data.name);
        setPhone(data.phone || "");
        setAddress(data.address || "");
      }
    } catch {}
  }

  function applySavedAddress(addr) {
    setFullName(addr.fullName);
    setPhone(addr.phone);
    setAddress(addr.address);
    setCity(addr.city);
    setPincode(addr.pincode);
  }

  function handleAddressSelectChange(e) {
    const id = e.target.value;
    setSelectedAddressId(id);
    if (id === "new") {
      setFullName("");
      setPhone("");
      setAddress("");
      setCity("");
      setPincode("");
    } else {
      const matched = savedAddresses.find((a) => a._id === id);
      if (matched) applySavedAddress(matched);
    }
  }

  async function validateCartItems() {
    const products = await api("/products");
    const currentProducts = new Map(products.map((product) => [product._id, product]));
    const validItems = items
      .filter((item) => currentProducts.has(item._id))
      .map((item) => ({ ...currentProducts.get(item._id), quantity: item.quantity }));

    if (validItems.length !== items.length) {
      replaceCart(validItems);
      setError("Some products in your cart changed. Please check your cart and checkout again.");
      return null;
    }
    return validItems;
  }

  const gst = Math.round(subtotal * 0.18);
  const shipping = subtotal > 999 ? 0 : 49;
  const total = Math.max(0, subtotal + gst + shipping - discountAmount);

  async function handlePlaceOrder(simulatedPayment = null) {
    setError("");
    setSubmitting(true);
    try {
      const validItems = await validateCartItems();
      if (!validItems) {
        setSubmitting(false);
        return;
      }

      const shippingDetails = { fullName, phone, address, city, pincode };
      const billingDetails = sameAsShipping 
        ? shippingDetails
        : { fullName: billName, phone: billPhone, address: billAddress, city: billCity, pincode: billPincode };

      const orderBody = {
        items: validItems.map((item) => ({ product: item._id, quantity: item.quantity })),
        shippingAddress: shippingDetails,
        billingAddress: billingDetails,
        paymentMethod,
        discountAmount,
        couponCode: appliedCoupon
      };

      if (simulatedPayment) {
        orderBody.paymentResult = simulatedPayment;
      }

      await api("/orders", {
        method: "POST",
        body: orderBody
      });

      // Clear details
      clearCart();
      sessionStorage.removeItem("discountAmount");
      sessionStorage.removeItem("appliedCoupon");
      setShowPaymentModal(false);
      navigate("/orders");
    } catch (err) {
      setError(err.message || "Failed to place order");
    } finally {
      setSubmitting(false);
    }
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    setError("");

    if (!city || city.trim().toLowerCase() !== "palani") {
      setError("We currently deliver only within Palani. Please specify a shipping address in Palani.");
      return;
    }

    // Wallet Balance Check
    if (paymentMethod === "Wallet" && profile) {
      const balance = profile.walletBalance ?? 0;
      if (balance < total) {
        setError(`Insufficient wallet balance. You need ₹${total.toLocaleString("en-IN")}, but have ₹${balance.toLocaleString("en-IN")} in your wallet.`);
        return;
      }
    }

    if (paymentMethod === "Online Payment") {
      setShowPaymentModal(true);
    } else {
      handlePlaceOrder();
    }
  }

  if (!items.length) {
    return (
      <div className="empty-state">
        <h1>Your cart is empty</h1>
        <Link to="/shop">Shop Products</Link>
      </div>
    );
  }

  return (
    <div className="checkout-page" style={{ position: "relative" }}>
      
      {/* Checkout Addresses & Payment Forms */}
      <form onSubmit={handleFormSubmit} className="checkout-form" style={{ width: "100%", maxWidth: "600px", alignContent: "start" }}>
        <h1 style={{ textAlign: "left", fontSize: "24px" }}>Shipping Checkout</h1>
        {error && <p className="form-error">{error}</p>}

        {/* Address Book Selection */}
        {savedAddresses.length > 0 && (
          <label>
            Select Saved Address
            <select value={selectedAddressId} onChange={handleAddressSelectChange} style={{ background: "var(--bg-app)", color: "white", padding: "10px", fontSize: "14px" }}>
              {savedAddresses.map((addr) => (
                <option key={addr._id} value={addr._id}>
                  {addr.fullName} - {addr.address}, {addr.city} ({addr.pincode})
                </option>
              ))}
              <option value="new">+ Enter New Address</option>
            </select>
          </label>
        )}

        {/* Shipping Form fields */}
        <div style={{ display: "grid", gap: "12px", marginTop: "10px" }}>
          <div className="form-pair">
            <label>
              Full name
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </label>
            <label>
              Mobile number
              <input value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </label>
          </div>
          <label>
            Shipping Address
            <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows="2" required />
          </label>
          <div className="form-pair">
            <label>
              City
              <input value={city} onChange={(e) => setCity(e.target.value)} required />
            </label>
            <label>
              Pincode
              <input value={pincode} onChange={(e) => setPincode(e.target.value)} required />
            </label>
          </div>
        </div>

        <hr style={{ border: 0, borderTop: "1px solid var(--border-color)", margin: "14px 0" }} />

        {/* Billing Address Toggle */}
        <div className="check-row">
          <input 
            type="checkbox" 
            id="sameBilling" 
            checked={sameAsShipping} 
            onChange={(e) => setSameAsShipping(e.target.checked)} 
          />
          <label htmlFor="sameBilling" style={{ cursor: "pointer", fontWeight: 600, fontSize: "14px" }}>Billing address same as shipping</label>
        </div>

        {!sameAsShipping && (
          <div style={{ display: "grid", gap: "12px", marginTop: "14px" }}>
            <h3>Billing Information</h3>
            <div className="form-pair">
              <label>
                Billing Full name
                <input value={billName} onChange={(e) => setBillName(e.target.value)} required />
              </label>
              <label>
                Billing Phone
                <input value={billPhone} onChange={(e) => setBillPhone(e.target.value)} required />
              </label>
            </div>
            <label>
              Billing Address
              <textarea value={billAddress} onChange={(e) => setBillAddress(e.target.value)} rows="2" required />
            </label>
            <div className="form-pair">
              <label>
                Billing City
                <input value={billCity} onChange={(e) => setBillCity(e.target.value)} required />
              </label>
              <label>
                Billing Pincode
                <input value={billPincode} onChange={(e) => setBillPincode(e.target.value)} required />
              </label>
            </div>
          </div>
        )}

        <hr style={{ border: 0, borderTop: "1px solid var(--border-color)", margin: "14px 0" }} />

        {/* Payment Methods */}
        <label>
          Choose Payment Method
          <select 
            value={paymentMethod} 
            onChange={(e) => setPaymentMethod(e.target.value)}
            style={{ background: "var(--bg-app)", color: "white", padding: "10px", fontSize: "14px" }}
          >
            <option value="Cash on Delivery">Cash on Delivery (COD)</option>
            <option value="Online Payment">Online UPI / Card Payment (Simulated Razorpay)</option>
            {profile && <option value="Wallet">Pay with Smart Wallet (Balance: ₹{(profile.walletBalance ?? 0).toLocaleString("en-IN")})</option>}
          </select>
        </label>

        <button type="submit" disabled={submitting}>
          {submitting ? "Placing Order..." : paymentMethod === "Online Payment" ? "Proceed to Payment" : "Place Order"}
        </button>
      </form>

      {/* Summary Box */}
      <aside className="summary-box" style={{ height: "fit-content", display: "grid", gap: "16px" }}>
        <h2 style={{ fontSize: "20px", fontWeight: 800 }}>Order Invoice</h2>
        <div style={{ display: "grid", gap: "8px", fontSize: "14px", color: "var(--text-secondary)" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Items Subtotal:</span>
            <span>₹{subtotal.toLocaleString("en-IN")}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>GST Tax (18%):</span>
            <span>₹{gst.toLocaleString("en-IN")}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Delivery Shipping:</span>
            <span>{shipping === 0 ? "FREE" : `₹${shipping}`}</span>
          </div>
          {discountAmount > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", color: "#f43f5e" }}>
              <span>Coupon Discount:</span>
              <span>-₹{discountAmount.toLocaleString("en-IN")}</span>
            </div>
          )}
          <hr style={{ border: 0, borderTop: "1px solid var(--border-color)", margin: "8px 0" }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "18px", fontWeight: 800, color: "white" }}>
            <span>Total Payable:</span>
            <span style={{ color: "var(--accent-gold)" }}>₹{total.toLocaleString("en-IN")}</span>
          </div>
        </div>
      </aside>

      {/* Simulated Razorpay Payment Overlay Gateway Modal */}
      {showPaymentModal && (
        <div style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(8, 12, 20, 0.85)",
          display: "grid",
          placeItems: "center",
          zIndex: 99999,
          padding: "20px"
        }}>
          <div className="buy-box" style={{
            width: "100%",
            maxWidth: "400px",
            padding: "28px",
            textAlign: "center",
            display: "grid",
            gap: "18px",
            boxShadow: "0 10px 40px rgba(0,0,0,0.8)"
          }}>
            <div style={{ color: "var(--primary)", display: "grid", placeItems: "center" }}>
              <CreditCard size={44} />
            </div>
            <h2 style={{ margin: 0, color: "white" }}>Razorpay Gateway</h2>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px", margin: 0 }}>
              Simulated Secure Payment Gateway authorization.
            </p>
            
            <div style={{ background: "var(--bg-app)", padding: "14px", borderRadius: "8px", fontSize: "14px", display: "grid", gap: "6px" }}>
              <div style={{ display: "flex", justifyBetween: "space-between" }}>
                <span>Payee:</span>
                <strong>Aarudhra Smart Store</strong>
              </div>
              <div style={{ display: "flex", justifyBetween: "space-between" }}>
                <span>Payable Amount:</span>
                <strong style={{ color: "var(--accent-gold)" }}>₹{total.toLocaleString("en-IN")}</strong>
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px", width: "100%", marginTop: "6px" }}>
              <button 
                type="button" 
                onClick={() => handlePlaceOrder({ id: "pay_" + Math.random().toString(36).substr(2, 9), status: "success", email: profile?.email || "customer@gmail.com" })}
                style={{ width: "100%" }}
              >
                Pay Now
              </button>
              <button 
                type="button" 
                onClick={() => setShowPaymentModal(false)}
                className="secondary-button" 
                style={{ width: "100%" }}
              >
                Cancel
              </button>
            </div>
            <div style={{ fontSize: "11px", color: "var(--text-muted)", display: "flex", alignItems: "center", justifyContent: "center", gap: "4px", marginTop: "4px" }}>
              <ShieldCheck size={14} style={{ color: "#10b981" }} /> 256-Bit SSL Encryption Protected
            </div>
          </div>
        </div>
      )}

    </div>
  );
}