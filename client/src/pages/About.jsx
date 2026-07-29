import React from "react";

export default function About() {
  return (
    <div className="page narrow">
      <section className="detail-info" style={{ display: "grid", gap: "20px" }}>
        <h1 style={{ textAlign: "center", marginBottom: "10px" }}>About Aarudhra Smart Store</h1>
        <p style={{ fontSize: "16px", lineHeight: "1.7", color: "var(--text-secondary)" }}>
          Welcome to <strong>Aarudhra Smart Store</strong>, located in the beautiful temple town of <strong>Palani, Tamil Nadu</strong>. 
          Founded and managed by <strong>D. Nandhakumar</strong>, we are committed to being your one-stop smart shopping destination.
        </p>
        <hr style={{ border: 0, borderTop: "1px solid var(--border-color)" }} />
        
        <h2>Our Store Story</h2>
        <p style={{ color: "var(--text-secondary)" }}>
          Aarudhra Smart Store started with a simple vision: to bring high-quality, practical daily needs to the people of Palani. 
          Whether you are a parent shopping for school essentials, a devotee looking for authentic brass pooja items, a home-maker seeking durable steel cookware, 
          or simply looking for a birthday gift, we have curated a diverse catalog to support every family.
        </p>

        <div className="form-pair" style={{ marginTop: "10px" }}>
          <div>
            <h3>Our Mission</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
              To provide superior quality home utility, stationery, and kitchen appliances at friendly retail prices, backed by local store pick-ups and fast WhatsApp delivery.
            </p>
          </div>
          <div>
            <h3>Our Vision</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
              To expand digitally and make e-commerce accessible to every household in Palani and surrounding regions while keeping trust and family-like service at our core.
            </p>
          </div>
        </div>

        <hr style={{ border: 0, borderTop: "1px solid var(--border-color)" }} />
        
        <h2>Our Services</h2>
        <ul style={{ paddingLeft: "20px", display: "grid", gap: "10px", color: "var(--text-secondary)" }}>
          <li>📚 <strong>Stationery & School Supplies:</strong> Wide selection of notebooks, bags, pens, and daily study combos.</li>
          <li>🍳 <strong>Kitchen & Home Needs:</strong> Pressure cookers, wet grinders, mixer grinders, and cleaning utility items.</li>
          <li>🏺 <strong>Brass Pooja Items:</strong> Fine diya lamps, plates, and puja sets selected for spiritual occasions.</li>
          <li>🎁 <strong>Gifts & Toys:</strong> Birthday party decors, return gift hampers, and toys for all ages.</li>
          <li>📱 <strong>Accessories:</strong> Handy mobile phone chargers, cables, and electronic daily helpers.</li>
        </ul>

        <hr style={{ border: 0, borderTop: "1px solid var(--border-color)" }} />

        <h2>Our Location in Palani</h2>
        <div style={{ borderRadius: "12px", overflow: "hidden", border: "1px solid var(--border-color)", height: "350px", width: "100%" }}>
          <iframe 
            title="Aarudhra Smart Store Location"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15694.757371490215!2d77.50974559812975!3d10.449704207903823!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b075e81d77a83d7%3A0xb35a09282fa2ba8b!2sPalani%2C%20Tamil%20Nadu!5e0!3m2!1sen!2sin!4v1721380000000!5m2!1sen!2sin" 
            width="100%" 
            height="100%" 
            style={{ border: 0 }} 
            allowFullScreen="" 
            loading="lazy" 
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </div>
      </section>
    </div>
  );
}
