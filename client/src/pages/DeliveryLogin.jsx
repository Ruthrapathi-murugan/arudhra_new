import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../store/AuthContext.jsx";
import { ShieldAlert } from "lucide-react";

export default function DeliveryLogin() {
  const navigate = useNavigate();
  const { login, logout } = useAuth();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setLoading(true);

    try {
      const user = await login(form.get("email"), form.get("password"));

      if (user.role !== "delivery") {
        await logout();
        setError("This login is only for delivery partners.");
        return;
      }

      navigate("/delivery");
    } catch (err) {
      setError(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page delivery-auth-page">
      <form className="auth-card delivery-auth-card" onSubmit={onSubmit} style={{ maxWidth: "420px", width: "100%" }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "16px" }}>
          <div style={{ background: "rgba(99, 102, 241, 0.1)", color: "#6366f1", padding: "14px", borderRadius: "50%" }}>
            <ShieldAlert size={36} />
          </div>
        </div>
        
        <h1 style={{ textAlign: "center", marginBottom: "6px" }}>Delivery Partner Sign In</h1>
        <p className="auth-note" style={{ textAlign: "center", marginBottom: "20px", color: "var(--text-secondary)" }}>
          Aarudhra Smart Store delivery portal access
        </p>

        {error && <p className="form-error" style={{ background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.2)", color: "#ef4444", padding: "10px", borderRadius: "6px", fontSize: "13px", margin: "0 0 16px" }}>{error}</p>}

        <label style={{ display: "grid", gap: "6px", marginBottom: "16px" }}>
          Email Address
          <input 
            name="email" 
            type="email" 
            required 
            style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--border-color)", background: "var(--bg-app)", color: "white", fontSize: "14px" }}
          />
        </label>

        <label style={{ display: "grid", gap: "6px", marginBottom: "20px" }}>
          Password
          <input 
            name="password" 
            type="password" 
            required 
            style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--border-color)", background: "var(--bg-app)", color: "white", fontSize: "14px" }}
          />
        </label>

        <button 
          type="submit" 
          disabled={loading}
          style={{ width: "100%", padding: "12px", borderRadius: "30px", border: "none", background: "var(--primary-gradient)", color: "white", fontWeight: "600", fontSize: "16px", cursor: "pointer" }}
        >
          {loading ? "Authenticating..." : "Sign In to Portal"}
        </button>

        <p style={{ textAlign: "center", marginTop: "16px", fontSize: "13px", color: "var(--text-muted)" }}>
          Not a delivery partner? <Link to="/login" style={{ color: "#6366f1", fontWeight: "600" }}>Customer login</Link>
        </p>
      </form>
    </div>
  );
}
