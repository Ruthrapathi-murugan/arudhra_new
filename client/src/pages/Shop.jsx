import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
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

const brands = [
  "Aarudhra Smart Store",
  "Wildcraft",
  "Milton",
  "PartyProps",
  "DSC",
  "Prestige",
  "Giri",
  "ClayCraft",
  "Preethi"
];

export default function Shop() {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters State
  const [keyword, setKeyword] = useState(() => searchParams.get("keyword") || "");
  const [category, setCategory] = useState(() => searchParams.get("category") || "");
  const [brand, setBrand] = useState(() => searchParams.get("brand") || "");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStock, setInStock] = useState(false);
  const [badge, setBadge] = useState(() => searchParams.get("badge") || "");
  const [sort, setSort] = useState("");

  useEffect(() => {
    const urlKeyword = searchParams.get("keyword") || "";
    const urlCategory = searchParams.get("category") || "";
    const urlBrand = searchParams.get("brand") || "";
    const urlBadge = searchParams.get("badge") || "";

    setKeyword(urlKeyword);
    setCategory(urlCategory);
    setBrand(urlBrand);
    setBadge(urlBadge);
  }, [searchParams]);

  useEffect(() => {
    fetchFilteredProducts();
  }, [keyword, category, brand, inStock, badge, sort]);

  async function fetchFilteredProducts() {
    setLoading(true);
    setError("");
    try {
      let query = `/products?keyword=${encodeURIComponent(keyword)}&category=${encodeURIComponent(category)}&brand=${encodeURIComponent(brand)}&inStock=${inStock}&badge=${badge}&sort=${sort}`;
      if (minPrice) query += `&minPrice=${minPrice}`;
      if (maxPrice) query += `&maxPrice=${maxPrice}`;

      const data = await api(query);
      setProducts(data);
    } catch (err) {
      setError(err.message || "Failed to fetch products");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setKeyword("");
    setCategory("");
    setBrand("");
    setMinPrice("");
    setMaxPrice("");
    setInStock(false);
    setBadge("");
    setSort("");
    
    // Quick re-trigger fetch
    setLoading(true);
    api("/products").then(setProducts).finally(() => setLoading(false));
  }

  return (
    <div className="page shop-layout">
      {/* Sidebar Filter Panel */}
      <aside className="buy-box" style={{ padding: "20px", display: "grid", gap: "16px", height: "fit-content" }}>
        <h2 style={{ fontFamily: "var(--font-heading)", fontWeight: 800, margin: 0, fontSize: "20px", borderBottom: "1px solid var(--border-color)", paddingBottom: "10px" }}>Filters</h2>

        {/* Search */}
        <label>
          Search Keyword
          <input 
            type="text" 
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchFilteredProducts()}
            placeholder="Search and press Enter..." 
            style={{ fontSize: "13px" }}
          />
        </label>

        {/* Category */}
        <label>
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ fontSize: "13px" }}>
            <option value="">All Categories</option>
            {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </label>

        {/* Brand */}
        <label>
          Brand
          <select value={brand} onChange={(e) => setBrand(e.target.value)} style={{ fontSize: "13px" }}>
            <option value="">All Brands</option>
            {brands.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </label>

        {/* Price Range */}
        <div>
          <span style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: "6px" }}>Price Range</span>
          <div className="form-pair">
            <input 
              type="number" 
              placeholder="Min" 
              value={minPrice} 
              onChange={(e) => setMinPrice(e.target.value)} 
              onKeyDown={(e) => e.key === "Enter" && fetchFilteredProducts()}
              style={{ padding: "6px", fontSize: "13px" }} 
            />
            <input 
              type="number" 
              placeholder="Max" 
              value={maxPrice} 
              onChange={(e) => setMaxPrice(e.target.value)} 
              onKeyDown={(e) => e.key === "Enter" && fetchFilteredProducts()}
              style={{ padding: "6px", fontSize: "13px" }} 
            />
          </div>
        </div>

        {/* Badge Flags */}
        <label>
          Badge / Offer
          <select value={badge} onChange={(e) => setBadge(e.target.value)} style={{ fontSize: "13px" }}>
            <option value="">No Badge Filter</option>
            <option value="isFeatured">Featured Items</option>
            <option value="isTrending">Trending Items</option>
            <option value="isOffer">Discounted Offers</option>
            <option value="isBestSeller">Best Sellers</option>
          </select>
        </label>

        {/* Stock Level */}
        <div className="check-row" style={{ marginTop: "4px" }}>
          <input 
            type="checkbox" 
            id="stockCheck" 
            checked={inStock} 
            onChange={(e) => setInStock(e.target.checked)} 
          />
          <label htmlFor="stockCheck" style={{ cursor: "pointer", fontWeight: 600, fontSize: "13px" }}>In Stock Only</label>
        </div>

        <button onClick={fetchFilteredProducts} style={{ padding: "8px", fontSize: "13px" }}>Apply Search</button>
        <button onClick={handleReset} className="secondary-button" style={{ padding: "8px", fontSize: "13px" }}>Reset All</button>
      </aside>

      {/* Main Grid View */}
      <section className="content-section" style={{ margin: 0, padding: 0, border: 0, background: "transparent", boxShadow: "none" }}>
        <div className="section-heading" style={{ marginBottom: "20px" }}>
          <h2 style={{ fontSize: "22px" }}>Product Catalog</h2>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <span style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)", padding: "6px 14px", borderRadius: "20px", fontSize: "13px" }}>
              {products.length} Products Found
            </span>

            {/* Sort Selector */}
            <select 
              value={sort} 
              onChange={(e) => setSort(e.target.value)} 
              style={{ padding: "8px 12px", background: "var(--bg-surface)", border: "1px solid var(--border-color)", borderRadius: "20px", color: "white", fontSize: "13px", outline: "none", cursor: "pointer" }}
            >
              <option value="">Sort: Featured</option>
              <option value="priceAsc">Price: Low to High</option>
              <option value="priceDesc">Price: High to Low</option>
              <option value="ratingDesc">Ratings: Top Rated</option>
              <option value="newest">Arrivals: Newest First</option>
            </select>
          </div>
        </div>

        {loading && <p className="notice">Loading products catalog...</p>}
        {error && <p className="notice error">{error}</p>}
        {!loading && !products.length && (
          <div className="empty-state" style={{ margin: "20px 0" }}>
            <h2>No products matched your filters.</h2>
            <button className="link-button" onClick={handleReset}>Clear All Filters</button>
          </div>
        )}

        <div className={`product-grid ${products.length < 3 ? "grid-auto-fill" : "grid-3-cols"}`}>
          {products.map((product, index) => (
            <ProductCard key={product._id} product={product} index={index} />
          ))}
        </div>
      </section>
    </div>
  );
}
