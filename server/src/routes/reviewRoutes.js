import express from "express";
import asyncHandler from "express-async-handler";
import Review from "../models/Review.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import { adminOnly, protect } from "../middleware/auth.js";

const router = express.Router();

// Get approved reviews for a product
router.get(
  "/product/:id",
  asyncHandler(async (req, res) => {
    const reviews = await Review.find({ product: req.params.id, isApproved: true })
      .sort({ createdAt: -1 })
      .populate("user", "name profilePicture");
    res.json(reviews);
  })
);

// Check if user is allowed to review (protect)
router.get(
  "/product/:id/can-review",
  protect,
  asyncHandler(async (req, res) => {
    const hasPurchased = await Order.exists({
      user: req.user._id,
      "items.product": req.params.id,
      status: { $ne: "Cancelled" }
    });
    res.json({ canReview: !!hasPurchased });
  })
);

// Submit a review (protect)
router.post(
  "/product/:id",
  protect,
  asyncHandler(async (req, res) => {
    const { rating, comment } = req.body;
    const productId = req.params.id;

    // Check if user has purchased the product
    const hasPurchased = await Order.exists({
      user: req.user._id,
      "items.product": productId,
      status: { $ne: "Cancelled" }
    });

    if (!hasPurchased) {
      res.status(403);
      throw new Error("You must purchase this product before writing a review");
    }

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    const review = await Review.create({
      product: productId,
      user: req.user._id,
      userName: req.user.name,
      rating: Number(rating),
      comment
    });

    // Update Product average rating and numReviews
    const allReviews = await Review.find({ product: productId, isApproved: true });
    product.numReviews = allReviews.length;
    if (allReviews.length > 0) {
      product.rating = allReviews.reduce((acc, item) => acc + item.rating, 0) / allReviews.length;
    }
    await product.save();

    res.status(201).json(review);
  })
);

// Get all reviews for admin
router.get(
  "/admin",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const reviews = await Review.find({})
      .sort({ createdAt: -1 })
      .populate("product", "name image")
      .populate("user", "name email");
    res.json(reviews);
  })
);

// Approve / Disapprove review
router.put(
  "/:id/approve",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const review = await Review.findById(req.params.id);
    if (!review) {
      res.status(404);
      throw new Error("Review not found");
    }
    review.isApproved = req.body.isApproved;
    await review.save();
    
    // Update product rating
    const product = await Product.findById(review.product);
    if (product) {
      const allReviews = await Review.find({ product: review.product, isApproved: true });
      product.numReviews = allReviews.length;
      if (allReviews.length > 0) {
        product.rating = allReviews.reduce((acc, item) => acc + item.rating, 0) / allReviews.length;
      } else {
        product.rating = 4.3; // reset to default
      }
      await product.save();
    }

    res.json(review);
  })
);

// Reply to review
router.post(
  "/:id/reply",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const review = await Review.findById(req.params.id);
    if (!review) {
      res.status(404);
      throw new Error("Review not found");
    }
    review.adminReply = req.body.reply;
    await review.save();
    res.json(review);
  })
);

// Delete review
router.delete(
  "/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const review = await Review.findById(req.params.id);
    if (!review) {
      res.status(404);
      throw new Error("Review not found");
    }
    await review.deleteOne();
    res.json({ message: "Review deleted" });
  })
);

export default router;
