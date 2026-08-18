import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../store/AuthContext.jsx";
import { api } from "../api.js";

export default function Login() {
  const navigate = useNavigate();
  const { login, loginOtp, loginGoogle, logout } = useAuth();
  const [error, setError] = useState("");
  const [loginMethod, setLoginMethod] = useState("password"); // "password" or "otp"

  // OTP State
  const [email, setEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpMessage, setOtpMessage] = useState("");

  // Google Initialisation
  useEffect(() => {
    let active = true;
    api("/auth/google/client-id")
      .then((data) => {
        if (!active) return;
        
        const initializeGoogle = () => {
          if (window.google) {
            window.google.accounts.id.initialize({
              client_id: data.clientId,
              callback: async (response) => {
                try {
                  const user = await loginGoogle(response.credential);
                  if (user.role === "admin") {
                    await logout();
                    setError("Please use the admin login page.");
                    return;
                  }
                  if (user.role === "delivery") {
                    await logout();
                    setError("Delivery partners must use the Delivery Login page.");
                    return;
                  }
                  navigate("/");
                } catch (err) {
                  setError(err.message || "Google Authentication failed");
                }
              }
            });
            window.google.accounts.id.renderButton(
              document.getElementById("google-signin-btn"),
              { theme: "outline", size: "large", width: "100%", shape: "pill" }
            );
          } else {
            // Retry after 500ms if script is still loading
            setTimeout(initializeGoogle, 500);
          }
        };

        initializeGoogle();
      })
      .catch((err) => console.error("Failed to load Google client ID:", err));

    return () => {
      active = false;
    };
  }, [loginGoogle, navigate]);

  // Handle send OTP
  async function handleSendOtp() {
    if (!email) {
      setError("Please enter your email address first.");
      return;
    }
    setOtpLoading(true);
    setError("");
    setOtpMessage("");
    try {
      const response = await api("/auth/send-login-otp", {
        method: "POST",
        body: JSON.stringify({ email })
      });
      setOtpSent(true);
      if (response && response.otp) {
        setOtpMessage(`Verification OTP: ${response.otp} (Development/Demo Mode)`);
      } else {
        setOtpMessage("Verification OTP sent to your email!");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setOtpLoading(false);
    }
  }

  // Handle onSubmit (for both password and OTP)
  async function onSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");

    try {
      let user;
      if (loginMethod === "password") {
        user = await login(form.get("email"), form.get("password"));
      } else {
        user = await loginOtp(email, form.get("otp"));
      }

      if (user.role === "admin") {
        await logout();
        setError("Please use the admin login page.");
        return;
      }

      if (user.role === "delivery") {
        await logout();
        setError("Delivery partners must use the Delivery Login page.");
        return;
      }

      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: "420px", width: "100%" }}>
        <form onSubmit={onSubmit} style={{ display: "grid", gap: "16px", width: "100%" }}>
          <h1 style={{ textAlign: "center", marginBottom: "8px" }}>Customer Sign In</h1>
          
          {error && <p className="form-error">{error}</p>}

          {/* Toggle buttons for Login Method */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", background: "rgba(0,0,0,0.05)", padding: "4px", borderRadius: "30px", marginBottom: "8px" }}>
            <button
              type="button"
              onClick={() => { setLoginMethod("password"); setError(""); }}
              style={{
                background: loginMethod === "password" ? "#6366f1" : "transparent",
                color: loginMethod === "password" ? "#ffffff" : "var(--text-primary)",
                border: "none",
                borderRadius: "26px",
                padding: "8px 16px",
                fontSize: "14px",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.3s ease"
              }}
            >
              Password Login
            </button>
            <button
              type="button"
              onClick={() => { setLoginMethod("otp"); setError(""); }}
              style={{
                background: loginMethod === "otp" ? "#6366f1" : "transparent",
                color: loginMethod === "otp" ? "#ffffff" : "var(--text-primary)",
                border: "none",
                borderRadius: "26px",
                padding: "8px 16px",
                fontSize: "14px",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.3s ease"
              }}
            >
              Email OTP Login
            </button>
          </div>

          {loginMethod === "password" ? (
            <>
              <label>Email<input name="email" type="email" required /></label>
              <label>Password<input name="password" type="password" required /></label>
              <button type="submit">Sign in</button>
            </>
          ) : (
            <>
              <div style={{ display: "grid", gap: "8px", width: "100%" }}>
                <label style={{ display: "flex", flexDirection: "column" }}>
                  Email
                  <div style={{ display: "flex", gap: "10px", marginTop: "8px", width: "100%" }}>
                    <input 
                      name="email" 
                      type="email" 
                      value={email} 
                      onChange={(e) => setEmail(e.target.value)} 
                      disabled={otpSent} 
                      required 
                      style={{ flexGrow: 1 }}
                    />
                    {!otpSent && (
                      <button 
                        type="button" 
                        onClick={handleSendOtp} 
                        disabled={otpLoading || !email}
                        style={{ width: "auto", minWidth: "100px", padding: "10px 16px", whiteSpace: "nowrap", borderRadius: "30px" }}
                      >
                        {otpLoading ? "Sending..." : "Send OTP"}
                      </button>
                    )}
                  </div>
                </label>
                {otpMessage && <p style={{ margin: "2px 0 0", color: "#10b981", fontSize: "13px", fontWeight: "600" }}>{otpMessage}</p>}
              </div>

              {otpSent && (
                <label>Verification Code (OTP)
                  <input 
                    name="otp" 
                    placeholder="Enter 6-digit OTP" 
                    required 
                  />
                </label>
              )}

              <button type="submit" disabled={!otpSent}>
                Sign in
              </button>
            </>
          )}
        </form>

        <div style={{ margin: "20px 0 10px", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
          <hr style={{ flexGrow: 1, border: "0", borderTop: "1px solid rgba(0,0,0,0.1)" }} />
          <span style={{ fontSize: "12px", color: "#888", fontWeight: "600", textTransform: "uppercase" }}>or</span>
          <hr style={{ flexGrow: 1, border: "0", borderTop: "1px solid rgba(0,0,0,0.1)" }} />
        </div>

        {/* Google Sign In Button Container */}
        <div id="google-signin-btn" style={{ width: "100%", display: "flex", justifyContent: "center" }}></div>

        <div style={{ display: "grid", gap: "8px", marginTop: "20px", textAlign: "center", fontSize: "14px" }}>
          <p style={{ margin: 0 }}>New customer? <Link to="/register" style={{ color: "#6366f1", fontWeight: "600" }}>Create your account</Link></p>
          <p style={{ margin: 0 }}>Admin? <Link to="/admin-login" style={{ color: "#6366f1", fontWeight: "600" }}>Use admin login</Link></p>
        </div>
      </div>
    </div>
  );
}