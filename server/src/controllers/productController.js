import asyncHandler from "express-async-handler";
import Product from "../models/Product.js";

function toSlug(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const getProducts = asyncHandler(async (req, res) => {
  const {
    keyword = "",
    category = "",
    brand = "",
    minPrice,
    maxPrice,
    inStock,
    sort = "",
    badge = ""
  } = req.query;
  const filter = {};

  if (keyword) {
    filter.$or = [
      { name: { $regex: keyword, $options: "i" } },
      { description: { $regex: keyword, $options: "i" } },
      { category: { $regex: keyword, $options: "i" } }
    ];
  }

  if (category) filter.category = category;
  if (brand) filter.brand = brand;

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  if (inStock === "true") {
    filter.stock = { $gt: 0 };
  }

  if (badge) {
    if (badge === "isFeatured") filter.isFeatured = true;
    if (badge === "isTrending") filter.isTrending = true;
    if (badge === "isOffer") filter.isOffer = true;
    if (badge === "isBestSeller") filter.isBestSeller = true;
  }

  let sortQuery = { isFeatured: -1, createdAt: -1 };
  if (sort === "priceAsc") sortQuery = { price: 1 };
  if (sort === "priceDesc") sortQuery = { price: -1 };
  if (sort === "ratingDesc") sortQuery = { rating: -1 };
  if (sort === "newest") sortQuery = { createdAt: -1 };

  const products = await Product.find(filter).sort(sortQuery);
  res.json(products);
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug });

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  res.json(product);
});

export const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create({
    ...req.body,
    slug: req.body.slug || toSlug(req.body.name)
  });
  res.status(201).json(product);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  Object.assign(product, req.body);
  if (req.body.name && !req.body.slug) product.slug = toSlug(req.body.name);
  await product.save();

  res.json(product);
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  await product.deleteOne();
  res.json({ message: "Product deleted" });
});
