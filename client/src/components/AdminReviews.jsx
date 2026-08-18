import React, { useEffect, useState } from "react";
import { api } from "../api.js";
import { Check, X, MessageSquare, Trash2, ShieldAlert } from "lucide-react";

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [activeReplyId, setActiveReplyId] = useState("");
  const [replyText, setReplyText] = useState("");

  useEffect(() => {
    fetchReviews();
  }, []);

  async function fetchReviews() {
    try {
      const data = await api("/reviews/admin");
      setReviews(data);
    } catch {}
  }

  async function handleToggleApprove(id, isApproved) {
    try {
      const updated = await api(`/reviews/${id}/approve`, {
        method: "PUT",
        body: { isApproved: !isApproved }
      });
      setReviews(reviews.map((r) => r._id === id ? { ...r, isApproved: updated.isApproved } : r));
    } catch {}
  }

  async function handleSendReply(e, id) {
    e.preventDefault();
    if (!replyText.trim()) return;
    try {
      const updated = await api(`/reviews/${id}/reply`, {
        method: "POST",
        body: { reply: replyText }
      });
      setReviews(reviews.map((r) => r._id === id ? { ...r, adminReply: updated.adminReply } : r));
      setActiveReplyId("");
      setReplyText("");
    } catch {}
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this review?")) return;
    try {
      await api(`/reviews/${id}`, { method: "DELETE" });
      setReviews(reviews.filter((r) => r._id !== id));
    } catch {}
  }

  return (
    <div className="admin-table-wrap" style={{ marginTop: "14px", background: "rgba(255,255,255,0.015)" }}>
      <h3 style={{ margin: "0 0 14px", color: "var(--text-primary)" }}>Customer Reviews Moderation</h3>
      
      <table className="admin-table" style={{ fontSize: "13px" }}>
        <thead>
          <tr>
            <th>Product</th>
            <th>Customer</th>
            <th>Rating</th>
            <th>Comment / Reply</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {reviews.length === 0 ? (
            <tr><td colSpan="6" style={{ textAlign: "center" }}>No reviews found in logs.</td></tr>
          ) : (
            reviews.map((rev) => (
              <tr key={rev._id}>
                <td>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <img src={rev.product?.image} alt="prod" style={{ width: "36px", height: "36px", objectFit: "cover", borderRadius: "4px" }} />
                    <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>{rev.product?.name}</span>
                  </div>
                </td>
                <td>
                  <div>{rev.user?.name}</div>
                  <small style={{ color: "var(--text-muted)" }}>{rev.user?.email}</small>
                </td>
                <td>
                  <span style={{ color: "var(--accent-gold)", fontWeight: 700 }}>
                    {"★".repeat(rev.rating)}
                  </span>
                </td>
                <td>
                  <div style={{ color: "var(--text-primary)" }}>"{rev.comment}"</div>
                  
                  {/* Admin Reply details */}
                  {rev.adminReply ? (
                    <div style={{ background: "rgba(99, 102, 241, 0.05)", padding: "6px 10px", borderRadius: "4px", marginTop: "6px", fontSize: "11px", borderLeft: "2px solid var(--primary)", color: "var(--text-secondary)" }}>
                      <strong>Reply:</strong> {rev.adminReply}
                    </div>
                  ) : activeReplyId === rev._id ? (
                    <form onSubmit={(e) => handleSendReply(e, rev._id)} style={{ display: "flex", gap: "6px", marginTop: "8px" }}>
                      <input 
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write admin reply..."
                        style={{ padding: "4px 8px", background: "var(--bg-app)", color: "var(--text-primary)", border: "1px solid var(--border-color)", borderRadius: "4px", fontSize: "11px" }}
                        required
                      />
                      <button type="submit" style={{ padding: "4px 10px", fontSize: "11px", width: "auto" }}>Send</button>
                      <button type="button" onClick={() => setActiveReplyId("")} className="secondary-button" style={{ padding: "4px 10px", fontSize: "11px", width: "auto" }}>Cancel</button>
                    </form>
                  ) : (
                    <button 
                      onClick={() => { setActiveReplyId(rev._id); setReplyText(""); }}
                      style={{ background: "transparent", color: "var(--primary)", padding: 0, marginTop: "6px", fontSize: "11px", width: "auto", display: "inline-flex", alignItems: "center", gap: "4px" }}
                    >
                      <MessageSquare size={12} /> Reply Review
                    </button>
                  )}
                </td>
                <td>
                  <span style={{ 
                    color: rev.isApproved ? "#10b981" : "var(--secondary)",
                    background: rev.isApproved ? "rgba(16, 185, 129, 0.1)" : "rgba(244, 63, 94, 0.1)",
                    padding: "4px 8px", borderRadius: "12px", fontSize: "11px", fontWeight: 700
                  }}>
                    {rev.isApproved ? "Approved" : "Pending Approval"}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button 
                      onClick={() => handleToggleApprove(rev._id, rev.isApproved)}
                      style={{ padding: "6px", background: rev.isApproved ? "rgba(244, 63, 94, 0.1)" : "rgba(16, 185, 129, 0.1)", color: rev.isApproved ? "var(--secondary)" : "#10b981", border: "1px solid var(--border-color)" }}
                      title={rev.isApproved ? "Disapprove" : "Approve"}
                    >
                      {rev.isApproved ? <X size={13} /> : <Check size={13} />}
                    </button>
                    <button 
                      onClick={() => handleDelete(rev._id)}
                      className="danger" 
                      style={{ padding: "6px" }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
