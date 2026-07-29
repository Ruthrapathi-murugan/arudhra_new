import React from "react";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Silently check/refresh session on mount
  useEffect(() => {
    async function checkSession() {
      try {
        const data = await api("/auth/refresh", { method: "POST" });
        
        // Enforce browser-close auto-logout for admin
        if (data.user?.role === "admin") {
          const isTabActive = sessionStorage.getItem("admin_session_active") === "true";
          if (!isTabActive) {
            // No active session in this tab/window, clear server cookies
            await api("/auth/logout", { method: "POST" });
            setUser(null);
          } else {
            setUser(data.user);
          }
        } else {
          setUser(data.user);
        }
      } catch (err) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    checkSession();
  }, []);

  async function login(email, password) {
    const data = await api("/auth/login", {
      method: "POST",
      body: { email, password }
    });
    
    if (data.role === "admin") {
      sessionStorage.setItem("admin_session_active", "true");
    }
    
    setUser(data);
    return data;
  }

  async function loginOtp(email, otp) {
    const data = await api("/auth/login-otp", {
      method: "POST",
      body: { email, otp }
    });
    
    if (data.role === "admin") {
      sessionStorage.setItem("admin_session_active", "true");
    }
    
    setUser(data);
    return data;
  }

  async function loginGoogle(credential) {
    const data = await api("/auth/google", {
      method: "POST",
      body: { credential }
    });
    
    if (data.role === "admin") {
      sessionStorage.setItem("admin_session_active", "true");
    }
    
    setUser(data);
    return data;
  }

  async function register(payload) {
    const data = await api("/auth/register", {
      method: "POST",
      body: payload
    });
    
    if (data.role === "admin") {
      sessionStorage.setItem("admin_session_active", "true");
    }
    
    setUser(data);
    return data;
  }

  async function logout() {
    try {
      await api("/auth/logout", { method: "POST" });
    } catch (err) {
      console.error("Logout error", err);
    }
    sessionStorage.removeItem("admin_session_active");
    setUser(null);
  }

  const value = useMemo(() => ({ 
    user, 
    login, 
    loginOtp,
    loginGoogle,
    register, 
    logout, 
    isAdmin: user?.role === "admin",
    loading 
  }), [user, loading]);

  if (loading) {
    return (
      <div style={{ display: "grid", placeItems: "center", minHeight: "100vh", background: "var(--bg-primary)", color: "var(--text-primary)" }}>
        <div style={{ textAlign: "center" }}>
          <p style={{ fontWeight: 600, fontSize: "16px", letterSpacing: "0.5px" }}>Loading session...</p>
        </div>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
