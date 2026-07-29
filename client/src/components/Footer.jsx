import React from "react";
import { Link } from "react-router-dom";
import { Phone, MapPin, Mail, ExternalLink } from "lucide-react";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-brand-section">
          <Link className="brand" to="/">
            <img src="/hero/logo.png" alt="Aarudhra Smart Store Logo" className="brand-logo" />
            <div className="brand-text">
              <span>Aarudhra</span>
              <small>Smart Store</small>
            </div>
          </Link>
          <p className="footer-desc">
            Your premium destination for school essentials, home utility items, brass pooja supplies, kitchen appliances, and birthday gifts.
          </p>
        </div>

        <div className="footer-links-grid">
          <div className="footer-col">
            <h3>Quick Links</h3>
            <ul>
              <li><Link to="/shop">Shop Catalog</Link></li>
              <li><Link to="/offers">Offers & Coupons</Link></li>
              <li><Link to="/about">About Store</Link></li>
              <li><Link to="/contact">Support & Contact</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>Popular Categories</h3>
            <ul>
              <li><Link to="/shop?category=School Essentials">School Essentials</Link></li>
              <li><Link to="/shop?category=Home Utility">Home Utility</Link></li>
              <li><Link to="/shop?category=Gift Items">Gift Items</Link></li>
              <li><Link to="/shop?category=Brass Pooja Items">Brass Pooja Items</Link></li>
            </ul>
          </div>

          <div className="footer-col contact-col">
            <h3>Get in Touch</h3>
            <ul>
              <li>
                <a 
                  href="https://maps.app.goo.gl/vciiNrkxjbdCACdg8" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  style={{ display: "flex", alignItems: "center", gap: "10px", color: "inherit" }}
                >
                  <MapPin size={16} className="contact-icon" />
                  <span>Aarudhra Smart Store, Palani, Tamil Nadu</span>
                </a>
              </li>
              <li>
                <Phone size={16} className="contact-icon" />
                <span>+91 81485 39529 / 74184 47772</span>
              </li>
              <li>
                <Mail size={16} className="contact-icon" />
                <span>support@aarudhrasmartstore.com</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-content">
          <p>&copy; {new Date().getFullYear()} Aarudhra Smart Store. All rights reserved.</p>
          <p className="credits">
            Created by{" "}
            <a 
              href="https://ruthradigitalsolutions.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="backlink"
            >
              Ruthra Digital Solutions <ExternalLink size={12} className="link-arrow" />
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
