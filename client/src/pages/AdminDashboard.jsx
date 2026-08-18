import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import { TrendingUp, ShoppingBag, Users, Package, AlertTriangle, FileText, Gift, MessageSquare, LifeBuoy } from "lucide-react";
import AdminCouponManage from "../components/AdminCouponManage.jsx";
import AdminSupportTickets from "../components/AdminSupportTickets.jsx";
import AdminReviews from "../components/AdminReviews.jsx";
import AdminDeliveryManage from "../components/AdminDeliveryManage.jsx";

export default function AdminDashboard() {
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "dashboard";
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminDashboardData();
  }, []);

  async function fetchAdminDashboardData() {
    setLoading(true);
    try {
      const fetchedOrders = await api("/orders");
      const fetchedProducts = await api("/products");
      const fetchedUsers = await api("/auth/users");
      
      setOrders(fetchedOrders);
      setProducts(fetchedProducts);
      setUsers(fetchedUsers);
    } catch {}
    setLoading(false);
  }

  // Analytics Computations
  const totalRevenue = orders.reduce((sum, order) => {
    return order.status !== "Cancelled" ? sum + order.totalPrice : sum;
  }, 0);
  const pendingOrders = orders.filter((o) => o.status === "Pending" || o.status === "Placed");
  const lowStockProducts = products.filter((p) => p.stock <= 5);
  const totalCustomersCount = users.length;

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--border-color)", paddingBottom: "14px", flexWrap: "wrap", gap: "10px" }}>
        <h1 style={{ margin: 0, fontSize: "28px", color: "var(--text-primary)", fontFamily: "var(--font-heading)" }}>Admin Operations Panel</h1>
      </div>

      {loading ? (
        <p className="notice">Loading admin metrics data...</p>
      ) : (
        <>
          {/* TAB 1: Dashboard Analytics */}
          {activeTab === "dashboard" && (
            <div style={{ display: "grid", gap: "28px" }}>
              {/* Stats Widgets Grid */}
              <div className="admin-stats-grid">
                
                {/* Revenue widget */}
                <div className="buy-box" style={{ padding: "20px", display: "flex", gap: "14px", alignItems: "center" }}>
                  <div style={{ padding: "10px", background: "rgba(251, 191, 36, 0.1)", color: "var(--accent-gold)", borderRadius: "8px" }}>
                    <TrendingUp size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>Total Revenue</span>
                    <strong style={{ display: "block", fontSize: "20px", color: "var(--text-primary)" }}>₹{totalRevenue.toLocaleString("en-IN")}</strong>
                  </div>
                </div>

                {/* Orders widget */}
                <div className="buy-box" style={{ padding: "20px", display: "flex", gap: "14px", alignItems: "center" }}>
                  <div style={{ padding: "10px", background: "rgba(99, 102, 241, 0.1)", color: "var(--primary)", borderRadius: "8px" }}>
                    <ShoppingBag size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>Total Orders</span>
                    <strong style={{ display: "block", fontSize: "20px", color: "var(--text-primary)" }}>{orders.length} Placed</strong>
                  </div>
                </div>

                {/* Customers widget */}
                <div className="buy-box" style={{ padding: "20px", display: "flex", gap: "14px", alignItems: "center" }}>
                  <div style={{ padding: "10px", background: "rgba(16, 185, 129, 0.1)", color: "#10b981", borderRadius: "8px" }}>
                    <Users size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>Active Customers</span>
                    <strong style={{ display: "block", fontSize: "20px", color: "var(--text-primary)" }}>{totalCustomersCount} Users</strong>
                  </div>
                </div>

                {/* Low Stock widget */}
                <div className="buy-box" style={{ padding: "20px", display: "flex", gap: "14px", alignItems: "center" }}>
                  <div style={{ padding: "10px", background: "rgba(244, 63, 94, 0.1)", color: "var(--secondary)", borderRadius: "8px" }}>
                    <AlertTriangle size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>Low Stock Items</span>
                    <strong style={{ display: "block", fontSize: "20px", color: "var(--text-primary)" }}>{lowStockProducts.length} Items</strong>
                  </div>
                </div>

              </div>

              {/* Detail Analytics row */}
              <div className="admin-charts-grid">
                
                {/* Recent Orders table */}
                <div className="admin-table-wrap" style={{ padding: "20px" }}>
                  <h3 style={{ margin: "0 0 12px", color: "var(--text-primary)", fontSize: "16px" }}>Recent Orders</h3>
                  <table className="admin-table" style={{ fontSize: "12px" }}>
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Total Price</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 3).map((o) => (
                        <tr key={o._id}>
                          <td>#{o._id.slice(-6).toUpperCase()}</td>
                          <td>{o.user?.name}</td>
                          <td>₹{o.totalPrice.toLocaleString("en-IN")}</td>
                          <td>{o.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Low Stock Alerts list */}
                <div className="admin-table-wrap" style={{ padding: "20px" }}>
                  <h3 style={{ margin: "0 0 12px", color: "var(--text-primary)", fontSize: "16px", display: "flex", alignItems: "center", gap: "6px" }}>
                    <AlertTriangle size={16} style={{ color: "var(--secondary)" }} /> Low Stock Inventory Alerts
                  </h3>
                  <table className="admin-table" style={{ fontSize: "12px" }}>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Sku</th>
                        <th>Price</th>
                        <th>Remaining Stock</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lowStockProducts.slice(0, 3).map((p) => (
                        <tr key={p._id}>
                          <td>{p.name}</td>
                          <td>{p.sku || "N/A"}</td>
                          <td>₹{p.price}</td>
                          <td style={{ color: "var(--secondary)", fontWeight: 700 }}>{p.stock} Left</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

              </div>
            </div>
          )}

          {/* TAB 2: Coupons */}
          {activeTab === "coupons" && <AdminCouponManage />}

          {/* TAB 3: Support Tickets */}
          {activeTab === "tickets" && <AdminSupportTickets />}

          {/* TAB 4: Reviews */}
          {activeTab === "reviews" && <AdminReviews />}

          {/* TAB 5: Delivery Partners */}
          {activeTab === "delivery" && <AdminDeliveryManage />}
        </>
      )}
    </div>
  );
}
