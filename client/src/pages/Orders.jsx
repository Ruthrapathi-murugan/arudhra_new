import React from "react";
import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/orders/mine").then(setOrders).catch((err) => setError(err.message));
  }, []);

  return (
    <div className="page narrow">
      <h1>My Orders</h1>
      {error && <p className="notice error">{error}</p>}
      {!orders.length && !error && <p className="notice">No orders yet.</p>}
      {orders.map((order) => {
        const orderId = order._id.slice(-6).toUpperCase();
        const waText = encodeURIComponent(
          `Hi Aarudhra Store, I placed Order #${orderId} for ₹${order.totalPrice}. Please update me on my order status.`
        );
        const waLink = `https://wa.me/918148539529?text=${waText}`;

        return (
          <article className="order-card" key={order._id}>
            <div>
              <strong>Order #{orderId}</strong>
              <span>{new Date(order.createdAt).toLocaleDateString()}</span>
            </div>
            <p><strong>Status:</strong> <span style={{ color: "var(--primary)", fontWeight: 700 }}>{order.status}</span></p>
            <p><strong>Payment:</strong> {order.paymentMethod} ({order.paymentStatus || "Pending"})</p>
            <p><strong>Total:</strong> ₹{order.totalPrice.toLocaleString("en-IN")}</p>
            <p style={{ margin: "8px 0 4px", fontWeight: 600 }}>Items:</p>
            <ul style={{ paddingLeft: "20px", margin: "0 0 16px" }}>
              {order.items.map((item) => <li key={item.product}>{item.name} x {item.quantity}</li>)}
            </ul>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "12px" }}>
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  background: "#25D366",
                  color: "white",
                  padding: "8px 16px",
                  borderRadius: "20px",
                  fontWeight: 700,
                  fontSize: "13px",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px"
                }}
              >
                📱 Send Order to WhatsApp
              </a>
              <a
                href={`/order/${order._id}/track`}
                style={{
                  background: "var(--bg-surface-elevated)",
                  border: "1px solid var(--border-color)",
                  color: "white",
                  padding: "8px 16px",
                  borderRadius: "20px",
                  fontWeight: 600,
                  fontSize: "13px"
                }}
              >
                Track Shipment
              </a>
            </div>
          </article>
        );
      })}
    </div>
  );
}
