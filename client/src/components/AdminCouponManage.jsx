import React, { useEffect, useState } from "react";
import { api } from "../api.js";
import { Plus, Trash2, Tag } from "lucide-react";

export default function AdminCouponManage() {
  const [coupons, setCoupons] = useState([]);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState("percentage");
  const [value, setValue] = useState("");
  const [minPurchase, setMinPurchase] = useState("");
  const [expiryDays, setExpiryDays] = useState(30);

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    fetchCoupons();
  }, []);

  async function fetchCoupons() {
    try {
      const data = await api("/coupons");
      setCoupons(data);
    } catch {}
  }

  async function handleCreate(e) {
    e.preventDefault();
    setMsg("");
    setErr("");
    setLoading(true);

    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + Number(expiryDays));

    try {
      const created = await api("/coupons", {
        method: "POST",
        body: {
          code: code.toUpperCase(),
          discountType,
          value: Number(value),
          minPurchase: Number(minPurchase || 0),
          expiryDate
        }
      });
      setCoupons([created, ...coupons]);
      setMsg(`Coupon "${created.code}" created successfully!`);
      setCode("");
      setValue("");
      setMinPurchase("");
    } catch (err) {
      setErr(err.message || "Failed to create coupon");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this coupon?")) return;
    try {
      await api(`/coupons/${id}`, { method: "DELETE" });
      setCoupons(coupons.filter((c) => c._id !== id));
    } catch {}
  }

  return (
    <div className="admin-coupon-layout">
      {/* Create form */}
      <form onSubmit={handleCreate} className="admin-form" style={{ width: "100%", alignContent: "start", gap: "12px", background: "rgba(255,255,255,0.015)" }}>
        <h3 style={{ margin: 0, color: "var(--text-primary)" }}>Create Coupon</h3>
        {err && <p className="form-error" style={{ margin: 0 }}>{err}</p>}
        {msg && <p style={{ color: "#10b981", margin: 0, fontSize: "12px" }}>{msg}</p>}

        <label>
          Coupon Code
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. EXTRA20" required />
        </label>

        <label>
          Discount Type
          <select value={discountType} onChange={(e) => setDiscountType(e.target.value)} style={{ background: "var(--bg-app)", color: "var(--text-primary)", padding: "8px" }}>
            <option value="percentage">Percentage (%)</option>
            <option value="flat">Flat Amount (₹)</option>
          </select>
        </label>

        <label>
          Discount Value
          <input type="number" value={value} onChange={(e) => setValue(e.target.value)} placeholder="e.g. 15 or 100" required />
        </label>

        <label>
          Min Purchase (₹)
          <input type="number" value={minPurchase} onChange={(e) => setMinPurchase(e.target.value)} placeholder="e.g. 299" />
        </label>

        <label>
          Expiry (Days from now)
          <input type="number" value={expiryDays} onChange={(e) => setExpiryDays(e.target.value)} required />
        </label>

        <button type="submit" disabled={loading} style={{ padding: "8px 14px", fontSize: "13px" }}>
          <Plus size={16} style={{ display: "inline", marginRight: "4px" }} /> Add Coupon
        </button>
      </form>

      {/* Coupons List */}
      <div className="admin-table-wrap" style={{ background: "rgba(255,255,255,0.015)", padding: "18px" }}>
        <h3 style={{ margin: "0 0 14px", color: "var(--text-primary)" }}>Active Coupons</h3>
        <table className="admin-table" style={{ fontSize: "13px" }}>
          <thead>
            <tr>
              <th>Code</th>
              <th>Discount Type</th>
              <th>Value</th>
              <th>Min Purchase</th>
              <th>Expiry</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {coupons.length === 0 ? (
              <tr><td colSpan="6" style={{ textAlign: "center" }}>No coupons found.</td></tr>
            ) : (
              coupons.map((coupon) => (
                <tr key={coupon._id}>
                  <td style={{ fontWeight: 700, color: "var(--text-primary)" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}><Tag size={12} /> {coupon.code}</span>
                  </td>
                  <td>{coupon.discountType}</td>
                  <td>{coupon.discountType === "percentage" ? `${coupon.value}%` : `₹${coupon.value}`}</td>
                  <td>₹{coupon.minPurchase}</td>
                  <td>{new Date(coupon.expiryDate).toLocaleDateString()}</td>
                  <td>
                    <button onClick={() => handleDelete(coupon._id)} className="danger" style={{ padding: "4px 8px" }}>
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
