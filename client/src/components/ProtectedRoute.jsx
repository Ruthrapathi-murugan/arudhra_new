import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../store/AuthContext.jsx";

export default function ProtectedRoute({ children, admin = false, role = "" }) {
  const { user, isAdmin } = useAuth();

  if (!user) {
    if (role === "delivery") return <Navigate to="/delivery-login" replace />;
    return <Navigate to={admin ? "/admin-login" : "/login"} replace />;
  }
  if (admin && !isAdmin) return <Navigate to="/admin-login" replace />;
  if (role && user.role !== role) {
    if (role === "delivery") return <Navigate to="/delivery-login" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
}
