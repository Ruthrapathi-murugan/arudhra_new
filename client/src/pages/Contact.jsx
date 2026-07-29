import React, { useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../store/AuthContext.jsx";
import { MessageSquare, Phone, Mail, Clock } from "lucide-react";

export default function Contact() {
  const { user } = useAuth();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!user) {
      setError("Please login to submit a support ticket.");
      return;
    }

    if (!subject || !message) {
      setError("Please fill out all fields.");
      return;
    }

    setLoading(true);
    try {
      await api("/tickets", {
        method: "POST",
        body: { subject, description: message }
      });
      setSuccess("Your support ticket has been submitted successfully! You can track replies in your Profile.");
      setSubject("");
      setMessage("");
    } catch (err) {
      setError(err.message || "Failed to submit ticket.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page contact-layout">
      <section className="detail-info" style={{ display: "grid", gap: "18px", alignContent: "start" }}>
        <h1>Contact Aarudhra Smart Store</h1>
        <p style={{ color: "var(--text-secondary)" }}>
          Have any questions about school bags, pooja brass diyas, kitchen wet grinders, or custom gift combinations? 
          Feel free to call us, send a WhatsApp message, or drop by our store in Palani.
        </p>

        <div style={{ display: "grid", gap: "12px", marginTop: "10px" }}>
          <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
            <Phone size={22} style={{ color: "var(--primary)" }} />
            <div>
              <strong>Call Support:</strong>
              <div style={{ color: "var(--text-secondary)" }}>+91 7418447772, +91 9865073386</div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
            <MessageSquare size={22} style={{ color: "var(--primary)" }} />
            <div>
              <strong>WhatsApp Order / Query:</strong>
              <div style={{ color: "var(--text-secondary)" }}>
                <a href="https://wa.me/918148539529" style={{ textDecoration: "underline" }} target="_blank" rel="noopener noreferrer">
                  +91 8148539529
                </a>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
            <Mail size={22} style={{ color: "var(--primary)" }} />
            <div>
              <strong>Email Address:</strong>
              <div style={{ color: "var(--text-secondary)" }}>support@aarudhrasmartstore.com</div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
            <Clock size={22} style={{ color: "var(--primary)" }} />
            <div>
              <strong>Working Hours:</strong>
              <div style={{ color: "var(--text-secondary)" }}>Monday - Sunday: 9:00 AM - 9:30 PM</div>
            </div>
          </div>
        </div>

        <hr style={{ border: 0, borderTop: "1px solid var(--border-color)", margin: "14px 0" }} />
        
        <h2>Visit Our Store</h2>
        <div style={{ borderRadius: "12px", overflow: "hidden", border: "1px solid var(--border-color)", height: "240px" }}>
          <iframe 
            title="Contact Maps View"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15694.757371490215!2d77.50974559812975!3d10.449704207903823!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b075e81d77a83d7%3A0xb35a09282fa2ba8b!2sPalani%2C%20Tamil%20Nadu!5e0!3m2!1sen!2sin!4v1721380000000!5m2!1sen!2sin" 
            width="100%" 
            height="100%" 
            style={{ border: 0 }} 
            allowFullScreen="" 
            loading="lazy"
          ></iframe>
        </div>
      </section>

      <section className="checkout-form" style={{ width: "100%", alignContent: "start" }}>
        <h1>Send Message / Support Ticket</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "13px", marginTop: "-6px" }}>
          Logged-in users can open support tickets and get replies directly in their profile dashboard.
        </p>

        {error && <p className="form-error">{error}</p>}
        {success && <p style={{ color: "#10b981", background: "rgba(16, 185, 129, 0.1)", padding: "10px", borderRadius: "6px", border: "1px solid rgba(16, 185, 129, 0.2)", fontSize: "13px" }}>{success}</p>}

        <form onSubmit={onSubmit} style={{ display: "grid", gap: "14px", marginTop: "14px" }}>
          <label>
            Subject / Query Topic
            <input 
              value={subject} 
              onChange={(e) => setSubject(e.target.value)} 
              placeholder="e.g. Inquiring about cooker delivery, wet grinder variants..." 
              required
            />
          </label>

          <label>
            Message / Details
            <textarea 
              rows={6}
              value={message} 
              onChange={(e) => setMessage(e.target.value)} 
              placeholder="Provide detail about your query..." 
              required
            />
          </label>

          <button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Send Ticket"}
          </button>
        </form>
      </section>
    </div>
  );
}
