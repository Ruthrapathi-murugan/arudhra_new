import React, { useEffect, useState } from "react";
import { useAuth } from "../store/AuthContext.jsx";
import { api } from "../api.js";
import { LogOut, MapPin, Phone, CheckCircle, Truck, Package, Sun, Moon } from "lucide-react";

export default function DeliveryPortal() {
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  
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

  async function fetchOrders() {
    try {
      setLoading(true);
      const data = await api("/orders/delivery/orders");
      setOrders(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  async function updateStatus(orderId, nextStatus) {
    try {
      setUpdatingId(orderId);
      await api(`/orders/${orderId}/delivery-status`, {
        method: "PUT",
        body: { status: nextStatus }
      });
      // Refresh list
      await fetchOrders();
    } catch (err) {
      alert("Error updating order: " + err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="delivery-portal">
      <header className="delivery-header">
        <div className="delivery-partner-info">
          <Truck size={28} className="delivery-logo-icon" />
          <div>
            <h1>Delivery Portal</h1>
            <p>Welcome, {user?.name}</p>
          </div>
        </div>
        <div className="delivery-actions">
          <button 
            className="theme-toggle-btn" 
            onClick={() => setIsLightMode(!isLightMode)}
            aria-label="Toggle theme"
          >
            {isLightMode ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <button onClick={logout} className="delivery-logout-btn" title="Logout">
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <main className="delivery-main">
        <h2>Assigned Deliveries ({orders.length})</h2>
        {loading && <p className="notice">Loading assigned deliveries...</p>}
        {error && <p className="notice error">{error}</p>}
        {!loading && !orders.length && (
          <div className="empty-deliveries">
            <CheckCircle size={48} className="success-icon" />
            <p>No active deliveries assigned. Enjoy your day!</p>
          </div>
        )}

        <div className="delivery-orders-list">
          {orders.map((order) => {
            const shortId = order._id.slice(-6).toUpperCase();
            return (
              <div key={order._id} className={`delivery-order-card ${order.status.toLowerCase().replace(/\s+/g, "-")}`}>
                <div className="order-card-header">
                  <h3>Order #{shortId}</h3>
                  <span className={`status-badge ${order.status.toLowerCase().replace(/\s+/g, "-")}`}>
                    {order.status}
                  </span>
                </div>

                <div className="order-card-body">
                  <div className="info-row">
                    <span className="label">Customer:</span>
                    <strong className="val">{order.shippingAddress.fullName}</strong>
                  </div>
                  <div className="info-row">
                    <Phone size={14} className="icon" />
                    <a href={`tel:${order.shippingAddress.phone}`} className="val phone-link">
                      {order.shippingAddress.phone}
                    </a>
                  </div>
                  <div className="info-row address-row">
                    <MapPin size={14} className="icon align-top" />
                    <span className="val address-val">
                      {order.shippingAddress.address}, {order.shippingAddress.city} - {order.shippingAddress.pincode}
                    </span>
                  </div>
                  <div className="info-row">
                    <span className="label">Amount:</span>
                    <strong className="val">₹{order.totalPrice.toLocaleString("en-IN")}</strong>
                  </div>
                  <div className="info-row">
                    <span className="label">Payment:</span>
                    <span className="val">{order.paymentMethod} ({order.paymentStatus})</span>
                  </div>
                </div>

                <div className="order-card-actions">
                  {order.status !== "Delivered" && order.status !== "Cancelled" && (
                    <>
                      {order.status !== "Out for Delivery" ? (
                        <button
                          disabled={updatingId === order._id}
                          onClick={() => updateStatus(order._id, "Out for Delivery")}
                          className="action-btn out-for-delivery-btn"
                        >
                          {updatingId === order._id ? "Updating..." : "Start Delivery (Out)"}
                        </button>
                      ) : (
                        <button
                          disabled={updatingId === order._id}
                          onClick={() => updateStatus(order._id, "Delivered")}
                          className="action-btn delivered-btn"
                        >
                          {updatingId === order._id ? "Updating..." : "Mark as Delivered"}
                        </button>
                      )}
                    </>
                  )}
                  {order.status === "Delivered" && (
                    <div className="delivered-banner">
                      <CheckCircle size={16} />
                      <span>Successfully Delivered</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
