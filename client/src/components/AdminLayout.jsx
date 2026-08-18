import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Package, ShoppingBag, Users, Gift, LifeBuoy, MessageSquare, LogOut, Sun, Moon } from "lucide-react";
import { useAuth } from "../store/AuthContext.jsx";

export default function AdminLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();

  const [isLightMode, setIsLightMode] = useState(
    () => localStorage.getItem("theme") === "light"
  );

  useEffect(() => {
    if (isLightMode) {
      document.body.classList.add("light-mode");
      localStorage.setItem("theme", "light");
    } else {
      document.body.classList.remove("light-mode");
      localStorage.setItem("theme", "dark");
    }
  }, [isLightMode]);

  // 15-minute inactivity auto-logout & session tab tracking
  useEffect(() => {
    let timeoutId;
    
    function resetTimer() {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        alert("Session expired due to inactivity. Please log in again.");
        logout();
      }, 15 * 60 * 1000); // 15 minutes
    }

    // Mark session as active in this browser tab
    sessionStorage.setItem("admin_session_active", "true");

    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    events.forEach((event) => window.addEventListener(event, resetTimer));

    resetTimer(); // Initialize timer

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      events.forEach((event) => window.removeEventListener(event, resetTimer));
    };
  }, [logout]);

  // Helper to determine if an admin tab is active based on search query params
  const isTabActive = (path, tabName) => {
    if (location.pathname !== path) return false;
    const tab = new URLSearchParams(location.search).get("tab");
    if (!tabName && !tab) return true; // defaults to dashboard when no tab query exists
    return tab === tabName;
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <Link className="brand" to="/">
            <span>Aarudhra</span>
            <small>Admin Panel</small>
          </Link>
        </div>
        <nav className="sidebar-nav">
          <Link
            to="/admin"
            className={`sidebar-link ${isTabActive("/admin", null) || isTabActive("/admin", "dashboard") ? "active" : ""}`}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </Link>
          <Link
            to="/admin/products"
            className={`sidebar-link ${location.pathname === "/admin/products" ? "active" : ""}`}
          >
            <Package size={18} />
            <span>Products</span>
          </Link>
          <Link
            to="/admin/orders"
            className={`sidebar-link ${location.pathname === "/admin/orders" ? "active" : ""}`}
          >
            <ShoppingBag size={18} />
            <span>Orders</span>
          </Link>
          <Link
            to="/admin?tab=delivery"
            className={`sidebar-link ${isTabActive("/admin", "delivery") ? "active" : ""}`}
          >
            <Users size={18} />
            <span>Delivery Partners</span>
          </Link>
          <Link
            to="/admin?tab=coupons"
            className={`sidebar-link ${isTabActive("/admin", "coupons") ? "active" : ""}`}
          >
            <Gift size={18} />
            <span>Coupons</span>
          </Link>
          <Link
            to="/admin?tab=tickets"
            className={`sidebar-link ${isTabActive("/admin", "tickets") ? "active" : ""}`}
          >
            <LifeBuoy size={18} />
            <span>Support Tickets</span>
          </Link>
          <Link
            to="/admin?tab=reviews"
            className={`sidebar-link ${isTabActive("/admin", "reviews") ? "active" : ""}`}
          >
            <MessageSquare size={18} />
            <span>Reviews</span>
          </Link>
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <span className="user-name">{user?.name || "Admin User"}</span>
            <span className="user-role">Administrator</span>
          </div>
          <button
            className="plain-action theme-toggle-btn"
            onClick={() => setIsLightMode(!isLightMode)}
            style={{ width: "100%", justifyContent: "flex-start", gap: "12px", border: "none", background: "rgba(255, 255, 255, 0.03)", padding: "10px 14px", borderRadius: "8px" }}
          >
            {isLightMode ? <Moon size={18} /> : <Sun size={18} />}
            <span>{isLightMode ? "Dark Theme" : "Light Theme"}</span>
          </button>
          <button onClick={logout} className="logout-btn">
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
      <main className="admin-content">
        {children}
      </main>
    </div>
  );
}
