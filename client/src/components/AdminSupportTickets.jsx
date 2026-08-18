import React, { useEffect, useState } from "react";
import { api } from "../api.js";
import { Send, LifeBuoy } from "lucide-react";

export default function AdminSupportTickets() {
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [reply, setReply] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    fetchTickets();
  }, []);

  async function fetchTickets() {
    try {
      const data = await api("/tickets/admin");
      setTickets(data);
    } catch {}
  }

  async function handleSendReply(e) {
    e.preventDefault();
    if (!reply.trim() || !selectedTicket) return;
    setErr("");
    try {
      const updated = await api(`/tickets/${selectedTicket._id}/message`, {
        method: "POST",
        body: { message: reply }
      });
      setSelectedTicket(updated);
      setReply("");
      fetchTickets();
    } catch (err) {
      setErr(err.message || "Failed to send message");
    }
  }

  async function handleClose(id) {
    try {
      const closed = await api(`/tickets/${id}/close`, { method: "PUT" });
      setSelectedTicket(closed);
      fetchTickets();
    } catch {}
  }

  return (
    <div className="admin-support-layout">
      {/* Sidebar ticket selector */}
      <div className="buy-box" style={{ padding: "16px", height: "fit-content", display: "grid", gap: "8px", background: "rgba(255,255,255,0.015)" }}>
        <h3 style={{ margin: "0 0 10px", color: "var(--text-primary)" }}>Support Threads</h3>
        {tickets.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>No support tickets found.</p>
        ) : (
          tickets.map((t) => (
            <div 
              key={t._id}
              onClick={() => setSelectedTicket(t)}
              style={{
                padding: "10px 12px",
                borderRadius: "8px",
                border: "1px solid var(--border-color)",
                cursor: "pointer",
                background: selectedTicket?._id === t._id ? "var(--primary-gradient)" : "transparent",
                color: "var(--text-primary)"
              }}
            >
              <div style={{ fontWeight: 700, fontSize: "13px" }}>{t.subject}</div>
              <small style={{ color: selectedTicket?._id === t._id ? "rgba(255,255,255,0.8)" : "var(--text-muted)" }}>
                By: {t.userName} ({t.status})
              </small>
            </div>
          ))
        )}
      </div>

      {/* Main chat window */}
      <div className="buy-box" style={{ padding: "20px", background: "rgba(255,255,255,0.015)", minHeight: "360px", display: "grid", alignContent: "space-between" }}>
        {!selectedTicket ? (
          <div style={{ textAlign: "center", margin: "auto" }}>
            <LifeBuoy size={44} style={{ color: "var(--text-muted)", marginBottom: "10px" }} />
            <p style={{ color: "var(--text-secondary)" }}>Select a support ticket thread from the sidebar to view detail and send replies.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gap: "16px", height: "100%", alignContent: "space-between" }}>
            {/* Header info */}
            <div style={{ display: "flex", justifyBetween: "space-between", alignItems: "center", borderBottom: "1px solid var(--border-color)", paddingBottom: "10px" }}>
              <div>
                <h3 style={{ margin: 0, color: "var(--text-primary)" }}>{selectedTicket.subject}</h3>
                <small style={{ color: "var(--text-secondary)" }}>User: {selectedTicket.userName} | Status: {selectedTicket.status}</small>
              </div>
              <div style={{ marginLeft: "auto" }}>
                {selectedTicket.status === "Open" && (
                  <button onClick={() => handleClose(selectedTicket._id)} className="secondary-button" style={{ padding: "6px 14px", fontSize: "11px", width: "auto" }}>
                    Close Ticket
                  </button>
                )}
              </div>
            </div>

            {/* Messages box list */}
            <div style={{ display: "grid", gap: "12px", maxHeight: "250px", overflowY: "auto", padding: "10px 0" }}>
              {selectedTicket.messages.map((msg, idx) => (
                <div 
                  key={idx}
                  style={{
                    alignSelf: msg.sender === "admin" ? "end" : "start",
                    background: msg.sender === "admin" ? "var(--primary-gradient)" : "var(--bg-surface-elevated)",
                    color: "var(--text-primary)",
                    padding: "10px 14px",
                    borderRadius: "12px",
                    maxWidth: "70%",
                    marginLeft: msg.sender === "admin" ? "auto" : "0"
                  }}
                >
                  <small style={{ display: "block", fontSize: "10px", opacity: 0.8, marginBottom: "2px", fontWeight: 700 }}>
                    {msg.senderName} ({msg.sender})
                  </small>
                  <p style={{ margin: 0, fontSize: "13px" }}>{msg.message}</p>
                </div>
              ))}
            </div>

            {/* Input reply form */}
            {selectedTicket.status === "Open" ? (
              <form onSubmit={handleSendReply} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "10px", borderTop: "1px solid var(--border-color)", paddingTop: "12px" }}>
                <input 
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Type administrative reply response..."
                  style={{ background: "var(--bg-app)", color: "var(--text-primary)", border: "1px solid var(--border-color)", borderRadius: "30px", padding: "10px 20px" }}
                  required
                />
                <button type="submit" style={{ width: "42px", height: "42px", borderRadius: "50%", padding: 0, display: "grid", placeItems: "center" }}>
                  <Send size={16} />
                </button>
              </form>
            ) : (
              <p style={{ color: "var(--text-muted)", fontSize: "12px", textAlign: "center" }}>Support ticket closed.</p>
            )}
            {err && <p className="form-error" style={{ margin: 0 }}>{err}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
