import React from "react";
import { useEffect, useState } from "react";
import { api } from "../api.js";

const statuses = ["Pending", "Confirmed", "Packed", "Shipped", "Out for Delivery", "Delivered", "Cancelled"];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [deliveryPersons, setDeliveryPersons] = useState([]);
  const [message, setMessage] = useState("");

  function loadOrders() {
    api("/orders").then(setOrders).catch((err) => setMessage(err.message));
  }

  useEffect(() => {
    loadOrders();
    api("/orders/delivery-persons")
      .then(setDeliveryPersons)
      .catch((err) => console.error("Error loading delivery persons:", err));
  }, []);

  async function updateStatus(id, status) {
    await api(`/orders/${id}/status`, { method: "PUT", body: { status } });
    loadOrders();
  }

  async function assignDelivery(orderId, deliveryPersonId) {
    try {
      await api(`/orders/${orderId}/assign-delivery`, {
        method: "PUT",
        body: { deliveryPersonId: deliveryPersonId || null }
      });
      loadOrders();
    } catch (err) {
      setMessage("Failed to assign agent: " + err.message);
    }
  }

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      <h1 style={{ margin: 0, fontSize: "28px", color: "var(--text-primary)", fontFamily: "var(--font-heading)" }}>Orders</h1>
      {message && <p className="notice">{message}</p>}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th>Delivery Partner</th>
              <th>Notify Customer</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const customerPhone = order.user?.phone || order.shippingAddress?.phone;
              const orderId = order._id.slice(-6).toUpperCase();
              const waText = encodeURIComponent(`Hi ${order.user?.name || 'Customer'}, your Aarudhra Smart Store order #${orderId} status is: ${order.status}. Thank you!`);
              const cleanPhone = customerPhone ? customerPhone.replace(/\D/g, "") : "";
              const formattedPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
              const waLink = formattedPhone ? `https://wa.me/${formattedPhone}?text=${waText}` : null;

              return (
                <tr key={order._id}>
                  <td>#{orderId}</td>
                  <td>{order.user?.name}<br /><small>{order.user?.phone}</small></td>
                  <td>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      {order.items.map((item, index) => (
                        <div key={index} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          {item.image ? (
                            <img 
                              src={item.image} 
                              alt={item.name} 
                              style={{ width: "36px", height: "36px", objectFit: "cover", borderRadius: "4px", border: "1px solid var(--border-color)" }} 
                            />
                          ) : (
                            <div style={{ width: "36px", height: "36px", borderRadius: "4px", background: "var(--bg-surface-elevated)", border: "1px solid var(--border-color)" }} />
                          )}
                          <span style={{ fontSize: "13px" }}>
                            {item.name} <strong style={{ color: "var(--accent-gold)" }}>x {item.quantity}</strong>
                          </span>
                        </div>
                      ))}
                    </div>
                  </td>
                  <td>₹{order.totalPrice}</td>
                  <td>
                    <select value={order.status} onChange={(event) => updateStatus(order._id, event.target.value)}>
                      {statuses.map((status) => <option key={status}>{status}</option>)}
                    </select>
                  </td>
                  <td>
                    <select 
                      value={order.deliveryPerson?._id || ""} 
                      onChange={(event) => assignDelivery(order._id, event.target.value)}
                      style={{ minWidth: "120px", background: "var(--bg-app)", border: "1px solid var(--border-color)", borderRadius: "4px", padding: "4px 8px", color: "var(--text-primary)" }}
                    >
                      <option value="">Unassigned</option>
                      {deliveryPersons.map((p) => (
                        <option key={p._id} value={p._id}>{p.name}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    {waLink ? (
                      <a 
                        href={waLink} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        style={{ color: "#25D366", fontWeight: 700, fontSize: "12px", background: "rgba(37, 211, 102, 0.1)", padding: "4px 10px", borderRadius: "12px", border: "1px solid rgba(37, 211, 102, 0.2)", display: "inline-flex", alignItems: "center", gap: "4px" }}
                      >
                        📱 Send WA Msg
                      </a>
                    ) : (
                      <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>No Phone</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
