import express from "express";
import asyncHandler from "express-async-handler";
import Coupon from "../models/Coupon.js";
import { adminOnly, protect } from "../middleware/auth.js";

const router = express.Router();

// Validate a coupon (public/customer)
router.post(
  "/validate",
  asyncHandler(async (req, res) => {
    const { code, totalPrice } = req.body;
    const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });

    if (!coupon) {
      res.status(404);
      throw new Error("Coupon code not found or inactive");
    }

    if (coupon.expiryDate < new Date()) {
      res.status(400);
      throw new Error("Coupon has expired");
    }

    if (totalPrice < coupon.minPurchase) {
      res.status(400);
      throw new Error(`Minimum purchase of ₹${coupon.minPurchase} required for this coupon`);
    }

    res.json({
      _id: coupon._id,
      code: coupon.code,
      discountType: coupon.discountType,
      value: coupon.value
    });
  })
);

// List all coupons (admin)
router.get(
  "/",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const coupons = await Coupon.find({}).sort({ createdAt: -1 });
    res.json(coupons);
  })
);

// Create new coupon (admin)
router.post(
  "/",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { code, discountType, value, minPurchase, maxUsage, expiryDate } = req.body;
    
    const exists = await Coupon.findOne({ code: code.toUpperCase() });
    if (exists) {
      res.status(400);
      throw new Error("Coupon code already exists");
    }

    const coupon = await Coupon.create({
      code: code.toUpperCase(),
      discountType,
      value,
      minPurchase,
      maxUsage,
      expiryDate
    });

    res.status(201).json(coupon);
  })
);

// Delete coupon (admin)
router.delete(
  "/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      res.status(404);
      throw new Error("Coupon not found");
    }
    await coupon.deleteOne();
    res.json({ message: "Coupon deleted successfully" });
  })
);

export default router;
