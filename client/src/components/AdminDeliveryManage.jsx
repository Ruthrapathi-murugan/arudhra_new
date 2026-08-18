import React, { useEffect, useState } from "react";
import { api } from "../api.js";
import { Plus, Edit2, Trash2, X } from "lucide-react";

export default function AdminDeliveryManage() {
  const [deliveryPersons, setDeliveryPersons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Modal / Form states
  const [showModal, setShowModal] = useState(false);
  const [editingPerson, setEditingPerson] = useState(null); // null means "Create mode", user object means "Edit mode"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [address, setAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchDeliveryPersons();
  }, []);

  async function fetchDeliveryPersons() {
    setLoading(true);
    setError("");
    try {
      const data = await api("/auth/delivery-persons");
      setDeliveryPersons(data);
    } catch (err) {
      setError(err.message || "Failed to load delivery agents");
    } finally {
      setLoading(false);
    }
  }

  function openCreateModal() {
    setEditingPerson(null);
    setName("");
    setEmail("");
    setPhone("");
    setPassword("");
    setAddress("");
    setError("");
    setSuccess("");
    setShowModal(true);
  }

  function openEditModal(person) {
    setEditingPerson(person);
    setName(person.name);
    setEmail(person.email);
    setPhone(person.phone || "");
    setPassword(""); // Keep password empty unless changing it
    setAddress(person.address || "");
    setError("");
    setSuccess("");
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    const payload = { name, email, phone, address };
    if (password) {
      payload.password = password;
    }

    try {
      if (editingPerson) {
        // Edit Mode
        await api(`/auth/delivery-persons/${editingPerson._id}`, {
          method: "PUT",
          body: payload
        });
        setSuccess("Delivery partner details updated successfully!");
      } else {
        // Create Mode
        if (!password) {
          throw new Error("Password is required for a new delivery partner");
        }
        payload.password = password;
        await api("/auth/delivery-persons", {
          method: "POST",
          body: payload
        });
        setSuccess("New delivery partner registered successfully!");
      }
      setShowModal(false);
      fetchDeliveryPersons();
    } catch (err) {
      setError(err.message || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this delivery partner?")) {
      return;
    }
    setError("");
    setSuccess("");
    try {
      await api(`/auth/delivery-persons/${id}`, { method: "DELETE" });
      setSuccess("Delivery partner deleted successfully!");
      fetchDeliveryPersons();
    } catch (err) {
      setError(err.message || "Deletion failed");
    }
  }

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ margin: 0, fontSize: "20px", color: "var(--text-primary)", fontFamily: "var(--font-heading)" }}>Delivery Partners</h2>
        <button 
          onClick={openCreateModal}
          style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "var(--primary-gradient)", color: "white", padding: "8px 16px", borderRadius: "8px", fontWeight: "600", fontSize: "14px", border: "none" }}
        >
          <Plus size={16} /> Register Delivery Agent
        </button>
      </div>

      {error && <p className="notice" style={{ background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.2)", color: "#ef4444" }}>{error}</p>}
      {success && <p className="notice" style={{ background: "rgba(16, 185, 129, 0.1)", border: "1px solid rgba(16, 185, 129, 0.2)", color: "#10b981" }}>{success}</p>}

      {loading ? (
        <p className="notice">Loading delivery agents list...</p>
      ) : deliveryPersons.length === 0 ? (
        <div className="empty-state" style={{ padding: "40px 20px" }}>
          <h3>No delivery agents registered yet</h3>
          <p style={{ color: "var(--text-secondary)" }}>Create a new agent profile to assign delivery orders.</p>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {deliveryPersons.map((person) => (
                <tr key={person._id}>
                  <td style={{ fontWeight: 600, color: "var(--text-primary)" }}>{person.name}</td>
                  <td>{person.email}</td>
                  <td>{person.phone || "N/A"}</td>
                  <td>{person.address || "N/A"}</td>
                  <td>
                    <div style={{ display: "flex", gap: "10px" }}>
                      <button 
                        onClick={() => openEditModal(person)}
                        style={{ background: "none", border: "none", color: "var(--primary)", cursor: "pointer", padding: "4px" }}
                        title="Edit Agent"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(person._id)}
                        style={{ background: "none", border: "none", color: "var(--secondary)", cursor: "pointer", padding: "4px" }}
                        title="Delete Agent"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Dialog */}
      {showModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 10000, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.7)", padding: "20px", backdropFilter: "blur(4px)" }}>
          <div style={{ width: "100%", maxWidth: "500px", background: "var(--bg-surface)", border: "1px solid var(--border-color)", borderRadius: "12px", boxShadow: "var(--shadow-lg)", overflow: "hidden" }}>
            
            {/* Modal Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", borderBottom: "1px solid var(--border-color)" }}>
              <h3 style={{ margin: 0, fontSize: "18px", color: "var(--text-primary)", fontFamily: "var(--font-heading)" }}>
                {editingPerson ? "Edit Delivery Agent" : "Register Delivery Agent"}
              </h3>
              <button onClick={() => setShowModal(false)} style={{ background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleSubmit} style={{ padding: "20px", display: "grid", gap: "16px" }}>
              <div style={{ display: "grid", gap: "6px" }}>
                <label style={{ fontSize: "13px", color: "var(--text-secondary)" }}>Name</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  required 
                  style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--border-color)", background: "var(--bg-app)", color: "var(--text-primary)", fontSize: "14px" }}
                />
              </div>

              <div style={{ display: "grid", gap: "6px" }}>
                <label style={{ fontSize: "13px", color: "var(--text-secondary)" }}>Email Address</label>
                <input 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  required 
                  style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--border-color)", background: "var(--bg-app)", color: "var(--text-primary)", fontSize: "14px" }}
                />
              </div>

              <div style={{ display: "grid", gap: "6px" }}>
                <label style={{ fontSize: "13px", color: "var(--text-secondary)" }}>Phone Number</label>
                <input 
                  type="tel" 
                  value={phone} 
                  onChange={(e) => setPhone(e.target.value)} 
                  style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--border-color)", background: "var(--bg-app)", color: "var(--text-primary)", fontSize: "14px" }}
                />
              </div>

              <div style={{ display: "grid", gap: "6px" }}>
                <label style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
                  Password {editingPerson && <span style={{ color: "var(--text-muted)", fontSize: "11px" }}>(leave blank to keep current)</span>}
                </label>
                <input 
                  type="password" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  required={!editingPerson}
                  minLength={6}
                  style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--border-color)", background: "var(--bg-app)", color: "var(--text-primary)", fontSize: "14px" }}
                />
              </div>

              <div style={{ display: "grid", gap: "6px" }}>
                <label style={{ fontSize: "13px", color: "var(--text-secondary)" }}>Address</label>
                <textarea 
                  value={address} 
                  onChange={(e) => setAddress(e.target.value)} 
                  rows={3}
                  style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--border-color)", background: "var(--bg-app)", color: "var(--text-primary)", fontSize: "14px", resize: "none" }}
                />
              </div>

              {error && <p style={{ color: "#ef4444", fontSize: "13px", margin: 0 }}>{error}</p>}

              {/* Form Actions */}
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "8px" }}>
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  style={{ padding: "8px 16px", borderRadius: "6px", border: "1px solid var(--border-color)", background: "none", color: "var(--text-secondary)", fontWeight: "600", fontSize: "14px" }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={submitting}
                  style={{ padding: "8px 16px", borderRadius: "6px", border: "none", background: "var(--primary-gradient)", color: "white", fontWeight: "600", fontSize: "14px" }}
                >
                  {submitting ? "Saving..." : editingPerson ? "Save Changes" : "Register Agent"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
}
