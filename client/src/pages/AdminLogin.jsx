import React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../store/AuthContext.jsx";

export default function AdminLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState("");

  async function onSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    try {
      const user = await login(form.get("email"), form.get("password"));

      if (user.role !== "admin") {
        setError("This login is only for admin users.");
        return;
      }

      navigate("/admin");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="auth-page admin-auth-page">
      <form className="auth-card admin-auth-card" onSubmit={onSubmit}>
        <h1>Admin Login</h1>
        <p className="auth-note">Aarudhra Smart Store management access</p>
        {error && <p className="form-error">{error}</p>}
        <label>Email<input name="email" type="email" required /></label>
        <label>Password<input name="password" type="password" required /></label>
        <button type="submit">Open Admin Panel</button>
        <p><Link to="/login">Customer login</Link></p>
      </form>
    </div>
  );
}