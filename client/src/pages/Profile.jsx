import React, { useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../store/AuthContext.jsx";
import { UserRound, MapPin, Wallet, Heart, LifeBuoy, Plus, Trash2, Send } from "lucide-react";
import { Link } from "react-router-dom";

export default function Profile() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");

  // Profile Form States
  const [profileName, setProfileName] = useState(user?.name || "");
  const [profilePhone, setProfilePhone] = useState(user?.phone || "");
  const [profileAddress, setProfileAddress] = useState(user?.address || "");
  const [profilePic, setProfilePic] = useState(user?.profilePicture || "");
  const [passwordCurrent, setPasswordCurrent] = useState("");
  const [passwordNew, setPasswordNew] = useState("");
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");

  // Address Book States
  const [addresses, setAddresses] = useState([]);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newPincode, setNewPincode] = useState("");
  const [addrErr, setAddrErr] = useState("");

  // Wallet States
  const [walletBalance, setWalletBalance] = useState(user?.walletBalance || 0);
  const [rewardPoints, setRewardPoints] = useState(user?.rewardPoints || 0);
  const [depositAmount, setDepositAmount] = useState("");
  const [walletMsg, setWalletMsg] = useState("");

  // Wishlist States
  const [wishlist, setWishlist] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  // Tickets States
  const [tickets, setTickets] = useState([]);
  const [activeTicket, setActiveTicket] = useState(null);
  const [replyMessage, setReplyMessage] = useState("");
  const [ticketErr, setTicketErr] = useState("");

  useEffect(() => {
    if (user) {
      setProfileName(user.name);
      setProfilePhone(user.phone || "");
      setProfileAddress(user.address || "");
      setProfilePic(user.profilePicture || "");
      setWalletBalance(user.walletBalance || 0);
      setRewardPoints(user.rewardPoints || 0);
      
      // Fetch initial data
      fetchAddresses();
      fetchWishlist();
      fetchTickets();
    }
  }, [user]);

  async function fetchAddresses() {
    try {
      const data = await api("/auth/profile");
      setAddresses(data.addresses || []);
    } catch {}
  }

  async function fetchWishlist() {
    setWishlistLoading(true);
    try {
      const data = await api("/auth/wishlist");
      setWishlist(data);
    } catch {}
    setWishlistLoading(false);
  }

  async function fetchTickets() {
    try {
      const data = await api("/tickets/mine");
      setTickets(data);
    } catch {}
  }

  // Update Profile
  async function handleProfileUpdate(e) {
    e.preventDefault();
    setProfileMsg("");
    setProfileErr("");
    try {
      const updated = await api("/auth/profile", {
        method: "PUT",
        body: { name: profileName, phone: profilePhone, address: profileAddress, profilePicture: profilePic }
      });
      setProfileMsg("Profile updated successfully!");
    } catch (err) {
      setProfileErr(err.message || "Failed to update profile.");
    }
  }

  // Change Password
  async function handlePasswordUpdate(e) {
    e.preventDefault();
    setProfileMsg("");
    setProfileErr("");
    try {
      await api("/auth/password", {
        method: "PUT",
        body: { currentPassword: passwordCurrent, newPassword: passwordNew }
      });
      setProfileMsg("Password updated successfully!");
      setPasswordCurrent("");
      setPasswordNew("");
    } catch (err) {
      setProfileErr(err.message || "Failed to change password.");
    }
  }

  // Add saved address
  async function handleAddAddress(e) {
    e.preventDefault();
    setAddrErr("");
    try {
      const list = await api("/auth/addresses", {
        method: "POST",
        body: { fullName: newName, phone: newPhone, address: newAddress, city: newCity, pincode: newPincode }
      });
      setAddresses(list);
      setNewName("");
      setNewPhone("");
      setNewAddress("");
      setNewCity("");
      setNewPincode("");
    } catch (err) {
      setAddrErr(err.message || "Failed to save address");
    }
  }

  // Delete saved address
  async function handleDeleteAddress(id) {
    try {
      const list = await api(`/auth/addresses/${id}`, { method: "DELETE" });
      setAddresses(list);
    } catch {}
  }

  // Add Money
  async function handleDeposit(e) {
    e.preventDefault();
    setWalletMsg("");
    if (!depositAmount || Number(depositAmount) <= 0) return;
    try {
      const result = await api("/auth/wallet/deposit", {
        method: "POST",
        body: { amount: depositAmount }
      });
      setWalletBalance(result.walletBalance);
      setRewardPoints(result.rewardPoints);
      setDepositAmount("");
      setWalletMsg(`₹${Number(depositAmount).toLocaleString("en-IN")} deposited successfully! You earned welcome reward points.`);
    } catch {}
  }

  // Remove from Wishlist
  async function handleRemoveWishlist(id) {
    try {
      await api(`/auth/wishlist/${id}`, { method: "DELETE" });
      setWishlist(wishlist.filter((item) => item._id !== id));
    } catch {}
  }

  // Support ticket replies
  async function handleSendReply(e) {
    e.preventDefault();
    if (!replyMessage.trim() || !activeTicket) return;
    setTicketErr("");
    try {
      const updated = await api(`/tickets/${activeTicket._id}/message`, {
        method: "POST",
        body: { message: replyMessage }
      });
      setActiveTicket(updated);
      setReplyMessage("");
      fetchTickets();
    } catch (err) {
      setTicketErr(err.message || "Failed to send message");
    }
  }

  async function handleCloseTicket(id) {
    try {
      const closed = await api(`/tickets/${id}/close`, { method: "PUT" });
      setActiveTicket(closed);
      fetchTickets();
    } catch {}
  }

  if (!user) {
    return (
      <div className="empty-state">
        <h1>Access Denied</h1>
        <p>Please login to view your profile dashboard.</p>
        <Link to="/login">Sign In</Link>
      </div>
    );
  }

  return (
    <div className="page profile-layout">
      {/* Navigation tabs */}
      <aside className="buy-box" style={{ padding: "18px", height: "fit-content" }}>
        <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "20px", borderBottom: "1px solid var(--border-color)", paddingBottom: "14px" }}>
          <img 
            src={profilePic || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"} 
            alt="Profile Avatar" 
            style={{ width: "42px", height: "42px", borderRadius: "50%", objectFit: "cover" }}
          />
          <div style={{ minWidth: 0 }}>
            <h3 style={{ margin: 0, fontSize: "15px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</h3>
            <span style={{ fontSize: "11px", color: "var(--text-secondary)" }}>{user.email}</span>
          </div>
        </div>

        <nav style={{ display: "grid", gap: "6px" }}>
          <button 
            className={`plain-action ${activeTab === "profile" ? "active" : ""}`} 
            onClick={() => setActiveTab("profile")}
            style={{ width: "100%", justifyContent: "start", gap: "10px" }}
          >
            <UserRound size={16} /> Profile Details
          </button>
          <button 
            className={`plain-action ${activeTab === "addresses" ? "active" : ""}`} 
            onClick={() => setActiveTab("addresses")}
            style={{ width: "100%", justifyContent: "start", gap: "10px" }}
          >
            <MapPin size={16} /> Saved Addresses
          </button>
          <button 
            className={`plain-action ${activeTab === "wallet" ? "active" : ""}`} 
            onClick={() => setActiveTab("wallet")}
            style={{ width: "100%", justifyContent: "start", gap: "10px" }}
          >
            <Wallet size={16} /> Wallet & Rewards
          </button>
          <button 
            className={`plain-action ${activeTab === "wishlist" ? "active" : ""}`} 
            onClick={() => setActiveTab("wishlist")}
            style={{ width: "100%", justifyContent: "start", gap: "10px" }}
          >
            <Heart size={16} /> My Wishlist
          </button>
          <button 
            className={`plain-action ${activeTab === "tickets" ? "active" : ""}`} 
            onClick={() => setActiveTab("tickets")}
            style={{ width: "100%", justifyContent: "start", gap: "10px" }}
          >
            <LifeBuoy size={16} /> Support Tickets
          </button>
          <button onClick={logout} className="secondary-button" style={{ marginTop: "14px", padding: "8px 14px", fontSize: "13px" }}>
            Logout Account
          </button>
        </nav>
      </aside>

      {/* Main panel displays */}
      <section className="content-section" style={{ margin: 0, padding: "28px" }}>
        
        {/* TAB 1: Profile Details */}
        {activeTab === "profile" && (
          <div style={{ display: "grid", gap: "24px" }}>
            <div>
              <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 800 }}>Profile Settings</h2>
              <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>Change your shipping name, contact phone, or profile avatar.</p>

              {profileErr && <p className="form-error">{profileErr}</p>}
              {profileMsg && <p style={{ color: "#10b981", fontSize: "13px" }}>{profileMsg}</p>}

              <form onSubmit={handleProfileUpdate} style={{ display: "grid", gap: "14px", marginTop: "14px", maxWidth: "480px" }}>
                <label>
                  Full Name
                  <input value={profileName} onChange={(e) => setProfileName(e.target.value)} required />
                </label>
                <div className="form-pair">
                  <label>
                    Phone Number
                    <input value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} />
                  </label>
                  <label>
                    Profile Avatar URL
                    <input value={profilePic} onChange={(e) => setProfilePic(e.target.value)} placeholder="Avatar image URL" />
                  </label>
                </div>
                <label>
                  Primary Address Description
                  <textarea rows={2} value={profileAddress} onChange={(e) => setProfileAddress(e.target.value)} />
                </label>
                <button type="submit" style={{ width: "fit-content" }}>Save Profile Details</button>
              </form>
            </div>

            <hr style={{ border: 0, borderTop: "1px solid var(--border-color)" }} />

            <div>
              <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 800 }}>Security: Reset Password</h2>
              <form onSubmit={handlePasswordUpdate} style={{ display: "grid", gap: "14px", marginTop: "14px", maxWidth: "480px" }}>
                <label>
                  Current Password
                  <input type="password" value={passwordCurrent} onChange={(e) => setPasswordCurrent(e.target.value)} required />
                </label>
                <label>
                  New Secure Password
                  <input type="password" value={passwordNew} onChange={(e) => setPasswordNew(e.target.value)} required />
                </label>
                <button type="submit" style={{ width: "fit-content" }} className="secondary-button">Update Password</button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 2: Address Book */}
        {activeTab === "addresses" && (
          <div style={{ display: "grid", gap: "24px" }}>
            <div>
              <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 800 }}>Saved Address Book</h2>
              <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginBottom: "14px" }}>Manage multiple shipping destinations for fast checkout checkouts.</p>

              <div className="profile-grid-2">
                {addresses.length === 0 ? (
                  <p style={{ color: "var(--text-muted)" }}>No saved addresses. Add a shipping address using the panel on the right.</p>
                ) : (
                  addresses.map((addr) => (
                    <article key={addr._id} className="buy-box" style={{ padding: "16px", display: "grid", gap: "8px", position: "relative" }}>
                      <strong style={{ color: "white" }}>{addr.fullName}</strong>
                      <div style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
                        <div>{addr.address}</div>
                        <div>{addr.city} - {addr.pincode}</div>
                        <div>Phone: {addr.phone}</div>
                      </div>
                      <button 
                        onClick={() => handleDeleteAddress(addr._id)}
                        style={{ position: "absolute", bottom: "16px", right: "16px", background: "transparent", color: "var(--secondary)", width: "auto", padding: 0 }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </article>
                  ))
                )}
              </div>
            </div>

            <hr style={{ border: 0, borderTop: "1px solid var(--border-color)" }} />

            <div>
              <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 800 }}>Add New Shipping Address</h2>
              {addrErr && <p className="form-error">{addrErr}</p>}
              <form onSubmit={handleAddAddress} style={{ display: "grid", gap: "14px", marginTop: "14px", maxWidth: "480px" }}>
                <div className="form-pair">
                  <label>
                    Contact Full Name
                    <input value={newName} onChange={(e) => setNewName(e.target.value)} required />
                  </label>
                  <label>
                    Contact Phone
                    <input value={newPhone} onChange={(e) => setNewPhone(e.target.value)} required />
                  </label>
                </div>
                <label>
                  Street Address
                  <input value={newAddress} onChange={(e) => setNewAddress(e.target.value)} placeholder="House, Building, Area" required />
                </label>
                <div className="form-pair">
                  <label>
                    City
                    <input value={newCity} onChange={(e) => setNewCity(e.target.value)} required />
                  </label>
                  <label>
                    Postal Pincode
                    <input value={newPincode} onChange={(e) => setNewPincode(e.target.value)} required />
                  </label>
                </div>
                <button type="submit" style={{ width: "fit-content" }}><Plus size={16} style={{ display: "inline", marginRight: "4px" }} /> Save Address</button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 3: Wallet & Rewards */}
        {activeTab === "wallet" && (
          <div style={{ display: "grid", gap: "24px" }}>
            <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 800 }}>Wallet Dashboard</h2>
            
            <div className="profile-grid-2">
              <div className="buy-box" style={{ padding: "20px", textAlign: "center", display: "grid", placeContent: "center" }}>
                <span style={{ fontSize: "13px", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "1px" }}>Current Balance</span>
                <strong style={{ fontSize: "36px", color: "var(--accent-gold)", margin: "6px 0", fontFamily: "var(--font-heading)" }}>
                  ₹{walletBalance.toLocaleString("en-IN")}
                </strong>
                <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>Use at checkout for instant order processing.</span>
              </div>

              <div className="buy-box" style={{ padding: "20px", textAlign: "center", display: "grid", placeContent: "center" }}>
                <span style={{ fontSize: "13px", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "1px" }}>Reward Points</span>
                <strong style={{ fontSize: "36px", color: "var(--primary)", margin: "6px 0", fontFamily: "var(--font-heading)" }}>
                  {rewardPoints} pts
                </strong>
                <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>Earned on deposits and product deliveries.</span>
              </div>
            </div>

            <hr style={{ border: 0, borderTop: "1px solid var(--border-color)" }} />

            <div>
              <h3>Simulate Wallet Deposit</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>Add money to your smart wallet. Get an instant 5% reward points bonus on all deposits!</p>

              {walletMsg && <p style={{ color: "#10b981", background: "rgba(16, 185, 129, 0.1)", padding: "10px", borderRadius: "6px", border: "1px solid rgba(16, 185, 129, 0.2)", fontSize: "13px" }}>{walletMsg}</p>}

              <form onSubmit={handleDeposit} className="form-pair" style={{ maxWidth: "400px", marginTop: "14px", alignItems: "end" }}>
                <label style={{ width: "100%" }}>
                  Deposit Amount (₹)
                  <input type="number" value={depositAmount} onChange={(e) => setDepositAmount(e.target.value)} placeholder="e.g. 500" required />
                </label>
                <button type="submit" style={{ height: "45px" }}>Deposit</button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 4: Wishlist */}
        {activeTab === "wishlist" && (
          <div>
            <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 800, marginBottom: "14px" }}>My Wishlisted Items</h2>
            {wishlistLoading && <p className="notice">Loading wishlist...</p>}
            {!wishlistLoading && wishlist.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px" }}>
                <Heart size={44} style={{ color: "var(--text-muted)", marginBottom: "10px" }} />
                <p style={{ color: "var(--text-secondary)" }}>Your wishlist is empty. Start shopping and save items you love!</p>
                <Link to="/shop" className="cart-link" style={{ display: "inline-block", marginTop: "10px" }}>Browse Products</Link>
              </div>
            ) : (
              <div className="profile-grid-3">
                {wishlist.map((item) => (
                  <article key={item._id} className="product-card">
                    <Link to={`/product/${item.slug}`} className="product-image">
                      <img src={item.image} alt={item.name} />
                    </Link>
                    <div className="product-body">
                      <Link to={`/product/${item.slug}`} className="product-title" style={{ fontSize: "13px", minHeight: "36px" }}>{item.name}</Link>
                      <strong style={{ fontSize: "16px", color: "white" }}>₹{item.price.toLocaleString("en-IN")}</strong>
                      <button onClick={() => handleRemoveWishlist(item._id)} className="secondary-button" style={{ padding: "6px", fontSize: "12px", background: "transparent", color: "var(--secondary)", border: "1px solid var(--border-color)", marginTop: "6px" }}>
                        Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: Support Tickets */}
        {activeTab === "tickets" && (
          <div>
            <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 800, marginBottom: "14px" }}>Support Ticket Channels</h2>

            {!activeTicket ? (
              <div style={{ display: "grid", gap: "12px" }}>
                {tickets.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "30px" }}>
                    <p style={{ color: "var(--text-secondary)" }}>No open support tickets. You can submit one in our <Link to="/contact" style={{ color: "var(--primary)", textDecoration: "underline" }}>Contact Page</Link>.</p>
                  </div>
                ) : (
                  tickets.map((t) => (
                    <div 
                      key={t._id} 
                      onClick={() => setActiveTicket(t)}
                      className="buy-box" 
                      style={{ padding: "16px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}
                    >
                      <div>
                        <strong style={{ color: "white" }}>{t.subject}</strong>
                        <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px" }}>Last updated: {new Date(t.updatedAt).toLocaleDateString()}</div>
                      </div>
                      <span style={{ 
                        background: t.status === "Open" ? "rgba(16, 185, 129, 0.1)" : "rgba(107, 114, 128, 0.1)",
                        color: t.status === "Open" ? "#10b981" : "#9ca3af",
                        padding: "4px 10px", borderRadius: "12px", fontSize: "11px", fontWeight: 700 
                      }}>
                        {t.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="buy-box" style={{ padding: "20px", display: "grid", gap: "16px" }}>
                <div style={{ display: "flex", justifyBetween: "space-between", alignItems: "center", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px" }}>
                  <div>
                    <button onClick={() => setActiveTicket(null)} style={{ background: "transparent", color: "var(--primary)", padding: 0, width: "auto", fontSize: "13px", fontWeight: 700 }}>
                      &larr; Back to tickets list
                    </button>
                    <h3 style={{ margin: "6px 0 0", color: "white" }}>{activeTicket.subject}</h3>
                  </div>
                  <div style={{ marginLeft: "auto", display: "flex", gap: "10px" }}>
                    {activeTicket.status === "Open" && (
                      <button onClick={() => handleCloseTicket(activeTicket._id)} className="secondary-button" style={{ padding: "6px 14px", fontSize: "11px", width: "auto" }}>
                        Close Ticket
                      </button>
                    )}
                    <span style={{ 
                      background: activeTicket.status === "Open" ? "rgba(16, 185, 129, 0.1)" : "rgba(107, 114, 128, 0.1)",
                      color: activeTicket.status === "Open" ? "#10b981" : "#9ca3af",
                      padding: "6px 14px", borderRadius: "20px", fontSize: "11px", fontWeight: 700 
                    }}>
                      {activeTicket.status}
                    </span>
                  </div>
                </div>

                {/* Messages Chat Box */}
                <div style={{ display: "grid", gap: "12px", maxHeight: "300px", overflowY: "auto", padding: "10px 0" }}>
                  {activeTicket.messages.map((msg, idx) => (
                    <div 
                      key={idx} 
                      style={{ 
                        alignSelf: msg.sender === "customer" ? "end" : "start",
                        background: msg.sender === "customer" ? "var(--primary-gradient)" : "var(--bg-surface-elevated)",
                        color: "white",
                        padding: "10px 14px",
                        borderRadius: "12px",
                        maxWidth: "70%",
                        marginLeft: msg.sender === "customer" ? "auto" : "0"
                      }}
                    >
                      <small style={{ display: "block", fontSize: "10px", opacity: 0.8, marginBottom: "4px", fontWeight: 700 }}>
                        {msg.senderName}
                      </small>
                      <p style={{ margin: 0, fontSize: "13px" }}>{msg.message}</p>
                    </div>
                  ))}
                </div>

                {/* Ticket Reply Form */}
                {activeTicket.status === "Open" ? (
                  <form onSubmit={handleSendReply} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "10px", borderTop: "1px solid var(--border-color)", paddingTop: "14px" }}>
                    <input 
                      value={replyMessage} 
                      onChange={(e) => setReplyMessage(e.target.value)} 
                      placeholder="Write your reply message..." 
                      style={{ background: "var(--bg-app)", color: "white", border: "1px solid var(--border-color)", borderRadius: "30px", padding: "10px 20px" }}
                      required
                    />
                    <button type="submit" style={{ width: "42px", height: "42px", borderRadius: "50%", padding: 0, display: "grid", placeItems: "center" }}>
                      <Send size={16} />
                    </button>
                  </form>
                ) : (
                  <p style={{ color: "var(--text-muted)", fontSize: "12px", textAlign: "center" }}>This support ticket is closed. You can re-open it by replying on the contact form.</p>
                )}
                {ticketErr && <p className="form-error">{ticketErr}</p>}
              </div>
            )}
          </div>
        )}

      </section>
    </div>
  );
}
