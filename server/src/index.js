import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { connectDb } from "./config/db.js";
import { errorHandler, notFound } from "./middleware/error.js";
import authRoutes from "./routes/authRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import couponRoutes from "./routes/couponRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import ticketRoutes from "./routes/ticketRoutes.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(helmet());
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

// Custom cookie-parser middleware to avoid external npm packages
const cookieParser = (req, res, next) => {
  const cookieHeader = req.headers.cookie || "";
  req.cookies = {};
  cookieHeader.split(";").forEach((cookie) => {
    const parts = cookie.split("=");
    if (parts.length === 2) {
      req.cookies[parts[0].trim()] = decodeURIComponent(parts[1].trim());
    }
  });
  next();
};

app.use(cookieParser);

app.use(cors({
  origin(origin, callback) {
    const isLocalVite = /^http:\/\/localhost:517\d$/.test(origin || "");
    if (!origin || allowedOrigins.includes(origin) || isLocalVite) return callback(null, true);
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true
}));
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.json({ message: "Aarudhra Smart Store API is running" });
});

// Sitemap.xml Endpoint
app.get("/sitemap.xml", (req, res) => {
  res.header("Content-Type", "application/xml");
  res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>http://localhost:5173/</loc><priority>1.0</priority></url>
  <url><loc>http://localhost:5173/shop</loc><priority>0.8</priority></url>
  <url><loc>http://localhost:5173/offers</loc><priority>0.8</priority></url>
  <url><loc>http://localhost:5173/about</loc><priority>0.5</priority></url>
  <url><loc>http://localhost:5173/contact</loc><priority>0.5</priority></url>
</urlset>`);
});

// Robots.txt Endpoint
app.get("/robots.txt", (req, res) => {
  res.header("Content-Type", "text/plain");
  res.send(`User-agent: *
Allow: /
Disallow: /admin/
Sitemap: http://localhost:5000/sitemap.xml`);
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/tickets", ticketRoutes);

app.use(notFound);
app.use(errorHandler);

connectDb()
  .then(() => {
    app.listen(port, () => console.log(`Server running on port ${port}`));
  })
  .catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
