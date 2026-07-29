import React from "react";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, X, Sparkles } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import ProductCard from "../components/ProductCard.jsx";

const categories = [
  "Stationery",
  "School Essentials",
  "Birthday Decoration",
  "Sports Items",
  "Stainless Steel",
  "Brass Pooja Items",
  "Glass and Ceramic",
  "Gift Items",
  "Appliances",
  "Home Utility",
  "Cleaning"
];

const heroSlides = [
  {
    image: "/hero/IMG_0922.jpg",
    title: "Aarudhra Smart Store",
    subtitle: "Everything for school, home, gifting, pooja and daily essentials.",
    meta: "Owner: D. Nandhakumar | WhatsApp: 8148539529"
  },
  {
    image: "/hero/IMG_0923.jpg",
    title: "School and Stationery Deals",
    subtitle: "Bags, lunch boxes, notebooks, pens and student essentials in one place.",
    meta: "Call: 7418447772, 9865073386"
  },
  {
    image: "/hero/IMG_0924.jpg",
    title: "Home Utility Collection",
    subtitle: "Stainless steel, glass, ceramic, mats, mops and daily-use products.",
    meta: "Fast local shop support"
  },
  {
    image: "/hero/IMG_0925.jpg",
    title: "Gifts and Birthday Items",
    subtitle: "Decoration items, gift products and celebration supplies for every occasion.",
    meta: "WhatsApp orders available"
  },
  {
    image: "/hero/IMG_0926.jpg",
    title: "Pooja and Kitchen Essentials",
    subtitle: "Brass pooja items, cookers, mixers, grinders and useful appliances.",
    meta: "Aarudhra Smart Store"
  },
  {
    image: "/hero/IMG_0927.jpg",
    title: "Sports and Daily Needs",
    subtitle: "Sports items and practical products selected for everyday family shopping.",
    meta: "Shop online or contact the store"
  }
];

export default function Home() {
  const [params] = useSearchParams();
  const keyword = params.get("keyword") || "";
  const [selectedCategory, setSelectedCategory] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeSlide, setActiveSlide] = useState(0);
  const [touchStart, setTouchStart] = useState(null);
  const [showPromoPopup, setShowPromoPopup] = useState(false);

  useEffect(() => {
    const hasSeen = sessionStorage.getItem("hasSeenPromo");
    if (!hasSeen) {
      const timer = setTimeout(() => {
        setShowPromoPopup(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  function handleClosePromo() {
    setShowPromoPopup(false);
    sessionStorage.setItem("hasSeenPromo", "true");
  }

  useEffect(() => {
    setLoading(true);
    api(`/products?keyword=${encodeURIComponent(keyword)}&category=${encodeURIComponent(selectedCategory)}`)
      .then(setProducts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [keyword, selectedCategory]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, []);

  function showPreviousSlide() {
    setActiveSlide((current) => (current === 0 ? heroSlides.length - 1 : current - 1));
  }

  function showNextSlide() {
    setActiveSlide((current) => (current + 1) % heroSlides.length);
  }

  function onTouchEnd(event) {
    if (touchStart === null) return;

    const distance = touchStart - event.changedTouches[0].clientX;
    if (Math.abs(distance) > 45) {
      if (distance > 0) showNextSlide();
      else showPreviousSlide();
    }

    setTouchStart(null);
  }

  const featured = useMemo(() => products.filter((product) => product.isFeatured).slice(0, 4), [products]);

  return (
    <div className="page">
      <section
        className="hero-slider"
        aria-label="Store highlights"
        onTouchStart={(event) => setTouchStart(event.touches[0].clientX)}
        onTouchEnd={onTouchEnd}
      >
        <div className="hero-track" style={{ transform: `translateX(-${activeSlide * 100}%)` }}>
          {heroSlides.map((slide) => (
            <article className="hero-slide" key={slide.image}>
              <img src={slide.image} alt={slide.title} />
              <div className="hero-content">
                <p>{slide.title}</p>
                <h1>{slide.subtitle}</h1>
                <span>{slide.meta}</span>
              </div>
            </article>
          ))}
        </div>
        <button className="hero-arrow left" type="button" onClick={showPreviousSlide} aria-label="Previous slide">
          <ChevronLeft size={26} />
        </button>
        <button className="hero-arrow right" type="button" onClick={showNextSlide} aria-label="Next slide">
          <ChevronRight size={26} />
        </button>
        <div className="hero-dots" aria-label="Hero slider pages">
          {heroSlides.map((slide, index) => (
            <button
              key={slide.image}
              type="button"
              className={activeSlide === index ? "active" : ""}
              aria-label={`Show slide ${index + 1}`}
              onClick={() => setActiveSlide(index)}
            />
          ))}
        </div>
      </section>

      <section className="category-strip" aria-label="Categories">
        <button className={!selectedCategory ? "active" : ""} onClick={() => setSelectedCategory("")}>All</button>
        {categories.map((category) => (
          <button
            key={category}
            className={selectedCategory === category ? "active" : ""}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </section>

      {!!featured.length && (
        <section className="deal-band">
          <h2>Featured Deals</h2>
          <div className="mini-grid">
            {featured.map((product) => (
              <Link to={`/product/${product.slug}`} key={product._id}>
                <img src={product.image} alt={product.name} />
                <span>{product.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="content-section">
        <div className="section-heading">
          <h2>{keyword ? `Search results for "${keyword}"` : "Shop Products"}</h2>
          <span>{products.length} items</span>
        </div>
        {loading && <p className="notice">Loading products...</p>}
        {error && <p className="notice error">{error}</p>}
        {!loading && !products.length && <p className="notice">No products found.</p>}
        <div className="product-grid">
          {products.map((product, index) => <ProductCard key={product._id} product={product} index={index} />)}
        </div>
      </section>

      {/* Promo Popup Modal */}
      {showPromoPopup && (
        <div className="promo-modal-overlay" onClick={handleClosePromo}>
          <div className="promo-modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="promo-modal-close" onClick={handleClosePromo} aria-label="Close popup">
              <X size={20} />
            </button>
            <div className="promo-modal-icon">
              <Sparkles size={36} />
            </div>
            <h2>Special Delivery Offer!</h2>
            <div className="promo-modal-content">
              <div className="promo-offer-item">
                <span className="offer-badge">FREE DELIVERY</span>
                <p>Enjoy free home delivery on all orders <strong>above ₹2,000</strong> within a <strong>5 km radius</strong> around our store in Palani!</p>
              </div>
              <div className="promo-offer-item">
                <span className="offer-badge secondary">STORE TIMINGS</span>
                <p>We deliver from <strong>9:00 AM to 9:00 PM</strong> every single day of the week.</p>
              </div>
            </div>
            <button className="promo-modal-btn" onClick={handleClosePromo}>
              Start Shopping
            </button>
          </div>
        </div>
      )}
    </div>
  );
}