import React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../store/AuthContext.jsx";
import { api } from "../api.js";

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [error, setError] = useState("");
  
  const [email, setEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpMessage, setOtpMessage] = useState("");

  async function handleSendOtp() {
    if (!email) {
      setError("Please enter your email address first.");
      return;
    }
    setOtpLoading(true);
    setError("");
    setOtpMessage("");
    try {
      const response = await api("/auth/send-register-otp", {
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

  async function onSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    
    if (otpSent && !form.get("otp")) {
      setError("Please enter the verification code sent to your email.");
      return;
    }

    try {
      await register({
        name: form.get("name"),
        email: email,
        phone: form.get("phone"),
        address: form.get("address"),
        password: form.get("password"),
        otp: form.get("otp")
      });
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={onSubmit}>
        <h1>Create account</h1>
        {error && <p className="form-error">{error}</p>}
        <label>Name<input name="name" required /></label>
        <label>Mobile<input name="phone" required /></label>
        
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

        <label>Address<textarea name="address" rows="3" /></label>
        <label>Password<input name="password" type="password" minLength="6" required /></label>
        
        <button type="submit" disabled={!otpSent}>
          Create account
        </button>
        <p>Already registered? <Link to="/login">Sign in</Link></p>
      </form>
    </div>
  );
}
