import React, { useEffect, useState } from "react";
import { Menu, Search, ShoppingCart, UserRound, Sun, Moon, ChevronDown, X } from "lucide-react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../store/AuthContext.jsx";
import { useCart } from "../store/CartContext.jsx";

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, isAdmin } = useAuth();
  const isAdminPath = location.pathname.startsWith("/admin/") || location.pathname === "/admin";
  const { totalItems } = useCart();
  const [isBouncing, setIsBouncing] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isLightMode, setIsLightMode] = useState(
    () => localStorage.getItem("theme") === "light"
  );

  useEffect(() => {
    if (isLightMode) {
      document.body.classList.add("light-mode");
      localStorage.setItem("theme", "light");
    } else {
      document.body.classList.remove("light-mode");
      localStorage.setItem("theme", "dark");
    }
  }, [isLightMode]);

  useEffect(() => {
    if (totalItems > 0) {
      setIsBouncing(true);
      const timer = setTimeout(() => setIsBouncing(false), 400);
      return () => clearTimeout(timer);
    }
  }, [totalItems]);

  function onSearch(event) {
    event.preventDefault();
    const keyword = new FormData(event.currentTarget).get("keyword");
    navigate(`/shop?keyword=${encodeURIComponent(keyword || "")}`);
  }

  return (
    <>
      <header className="site-header">
        <div className="announcement-bar">
          <span>🚚 Free delivery on orders above ₹2,000 within 5 km radius | ⏰ Delivery: 9:00 AM - 9:00 PM (All Days)</span>
        </div>
        <div className="topbar">
          <div className="header-mobile-left hide-on-desktop">
            <button className="mobile-menu-trigger" onClick={() => setIsMenuOpen(true)} aria-label="Open menu">
              <Menu size={24} />
            </button>
            <button className="plain-action" onClick={() => setIsLightMode(!isLightMode)} aria-label="Toggle theme">
              {isLightMode ? <Moon size={20} /> : <Sun size={20} />}
            </button>
          </div>

          <div className="topbar-header">
            <Link className="brand" to="/">
              <img src="/hero/logo.png" alt="Aarudhra Smart Store Logo" className="brand-logo" />
              <div className="brand-text">
                <span>Aarudhra</span>
                <small>Smart Store</small>
              </div>
            </Link>
          </div>
          
          <form className={`search ${isMobileSearchOpen ? "mobile-open" : ""}`} onSubmit={onSearch}>
            <select aria-label="Category" onChange={(e) => navigate(`/shop?category=${encodeURIComponent(e.target.value)}`)}>
              <option value="">All</option>
              <option value="School Essentials">School</option>
              <option value="Home Utility">Home</option>
              <option value="Gift Items">Gifts</option>
            </select>
            <input name="keyword" placeholder="Search school bags, pooja items, appliances..." />
            <button aria-label="Search" type="submit"><Search size={20} /></button>
          </form>

          <div className="header-actions">
            <button className="plain-action hide-on-mobile" onClick={() => setIsLightMode(!isLightMode)} aria-label="Toggle theme" style={{ padding: "8px 10px" }}>
              {isLightMode ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            
            <button className="plain-action hide-on-desktop" onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)} aria-label="Toggle search">
              <Search size={22} />
            </button>

            {user ? (
              <Link className="plain-action" to="/profile" aria-label="Profile">
                <UserRound size={22} />
                <span className="hide-on-mobile">{user.name.split(" ")[0]}</span>
              </Link>
            ) : (
              <Link className="plain-action" to="/login" aria-label="Sign in">
                <UserRound size={22} />
                <span className="hide-on-mobile">Sign in</span>
              </Link>
            )}

            <Link className={`cart-link ${isBouncing ? "bounce" : ""}`} to="/cart" aria-label="Cart">
              <ShoppingCart size={22} />
              <strong className="cart-badge">{totalItems}</strong>
              <span className="hide-on-mobile">Cart</span>
            </Link>
          </div>
        </div>
        {!isAdminPath && (
          <nav className="subnav">
            <div className="catalog-dropdown-wrap">
              <Link to="/shop" className="catalog-trigger">
                <Menu size={18} /> Catalog <ChevronDown size={14} style={{ marginLeft: "2px" }} />
              </Link>
              <div className="catalog-dropdown-menu">
                <Link to="/shop?category=School Essentials">School Essentials</Link>
                <Link to="/shop?category=Home Utility">Home Utility</Link>
                <Link to="/shop?category=Gift Items">Gift Items</Link>
                <Link to="/shop?category=Stationery">Stationery</Link>
                <Link to="/shop?category=Stainless Steel">Stainless Steel</Link>
                <Link to="/shop?category=Brass Pooja Items">Brass Pooja Items</Link>
                <Link to="/shop?category=Glass and Ceramic">Glass & Ceramic</Link>
                <Link to="/shop?category=Appliances">Appliances</Link>
                <Link to="/shop" className="view-all-link">Browse Full Catalog &rarr;</Link>
              </div>
            </div>
            <NavLink to="/shop">Shop Catalog</NavLink>
            <NavLink to="/offers">Offers & Coupons</NavLink>
            <NavLink to="/about">About Store</NavLink>
            <NavLink to="/contact">Support & Contact</NavLink>
            {user && <NavLink to="/orders">My Orders</NavLink>}
            {isAdmin && <NavLink to="/admin">Admin Panel</NavLink>}
          </nav>
        )}
      </header>

      {/* Mobile Drawer Navigation Overlay and Sidebar */}
      <div className={`mobile-drawer-overlay ${isMenuOpen ? "open" : ""}`} onClick={() => setIsMenuOpen(false)} />
      <aside className={`mobile-drawer ${isMenuOpen ? "open" : ""}`}>
        <div className="drawer-header">
          <div className="brand">
            <img src="/hero/logo.png" alt="Aarudhra Smart Store Logo" className="brand-logo" />
            <div className="brand-text">
              <span>Aarudhra</span>
              <small>Smart Store</small>
            </div>
          </div>
          <button className="drawer-close" onClick={() => setIsMenuOpen(false)} aria-label="Close menu">
            <X size={24} />
          </button>
        </div>
        
        <div className="drawer-content">
          <nav className="drawer-nav">
            <h3>Menu</h3>
            <NavLink to="/shop" onClick={() => setIsMenuOpen(false)}>Shop Catalog</NavLink>
            <NavLink to="/offers" onClick={() => setIsMenuOpen(false)}>Offers & Coupons</NavLink>
            <NavLink to="/about" onClick={() => setIsMenuOpen(false)}>About Store</NavLink>
            <NavLink to="/contact" onClick={() => setIsMenuOpen(false)}>Support & Contact</NavLink>
            {user && <NavLink to="/orders" onClick={() => setIsMenuOpen(false)}>My Orders</NavLink>}
            {isAdmin && <NavLink to="/admin" onClick={() => setIsMenuOpen(false)}>Admin Panel</NavLink>}
          </nav>
          
          <div className="drawer-divider" />
          
          <nav className="drawer-categories">
            <h3>Categories</h3>
            <Link to="/shop?category=School Essentials" onClick={() => setIsMenuOpen(false)}>School Essentials</Link>
            <Link to="/shop?category=Home Utility" onClick={() => setIsMenuOpen(false)}>Home Utility</Link>
            <Link to="/shop?category=Gift Items" onClick={() => setIsMenuOpen(false)}>Gift Items</Link>
            <Link to="/shop?category=Stationery" onClick={() => setIsMenuOpen(false)}>Stationery</Link>
            <Link to="/shop?category=Stainless Steel" onClick={() => setIsMenuOpen(false)}>Stainless Steel</Link>
            <Link to="/shop?category=Brass Pooja Items" onClick={() => setIsMenuOpen(false)}>Brass Pooja Items</Link>
            <Link to="/shop?category=Glass and Ceramic" onClick={() => setIsMenuOpen(false)}>Glass & Ceramic</Link>
            <Link to="/shop?category=Appliances" onClick={() => setIsMenuOpen(false)}>Appliances</Link>
          </nav>

          <div className="drawer-divider" />

          <div className="drawer-footer">
            {user ? (
              <button className="drawer-logout-btn" onClick={() => { logout(); setIsMenuOpen(false); }}>
                Logout ({user.name.split(" ")[0]})
              </button>
            ) : (
              <Link to="/login" className="drawer-login-btn" onClick={() => setIsMenuOpen(false)}>
                Sign In
              </Link>
            )}
          </div>
        </div>
      </aside>

      {/* Floating WhatsApp Support Bubble */}
      <a 
        href="https://wa.me/918148539529" 
        target="_blank" 
        rel="noopener noreferrer" 
        className="whatsapp-bubble"
        aria-label="Chat on WhatsApp"
      >
        <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.46L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.625 1.45 5.48-.003 9.93-4.45 9.933-9.927.002-2.654-1.02-5.15-2.877-7.009C16.46 1.81 13.97 1.79 12.012 1.79c-5.485 0-9.94 4.453-9.943 9.933-.001 1.514.405 2.99 1.173 4.296l-.997 3.639 3.822-.994zm11.085-7.7c-.307-.154-1.82-.9-2.1-.998-.28-.098-.485-.147-.69.155-.203.303-.79.998-.97 1.2-.178.204-.356.226-.663.072-1.25-.625-2.053-1.096-2.868-2.5-.213-.367.213-.34.61-.137.356.183.486.225.69.537.204.312.102.597-.05.9-.153.304-.69 1.66-.84 2.016-.153.355-.306.385-.613.232-.306-.153-1.294-.478-2.464-1.52-.91-.81-1.526-1.814-1.705-2.12-.178-.306-.02-.47.133-.623.137-.137.307-.356.46-.533.153-.178.204-.306.307-.512.102-.204.05-.383-.025-.537-.077-.154-.69-1.66-.945-2.274-.25-.602-.503-.522-.69-.533-.178-.01-.383-.01-.587-.01-.204 0-.537.077-.817.383-.28.306-1.072 1.047-1.072 2.556s1.1 2.977 1.25 3.183c.153.204 2.164 3.31 5.244 4.634.733.315 1.306.504 1.753.645.736.233 1.407.2 1.938.12.59-.09 1.82-.743 2.077-1.46.255-.718.255-1.332.178-1.46-.076-.128-.28-.204-.587-.358z"/>
        </svg>
      </a>
    </>
  );
}
