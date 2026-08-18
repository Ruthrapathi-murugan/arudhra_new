import express from "express";
import asyncHandler from "express-async-handler";
import { 
  login, 
  profile, 
  register, 
  sendRegisterOtp, 
  refresh, 
  logout,
  sendLoginOtp,
  loginOtp,
  googleLogin,
  googleClientId
} from "../controllers/authController.js";
import { protect, adminOnly } from "../middleware/auth.js";
import User from "../models/User.js";
import Product from "../models/Product.js";

const router = express.Router();

router.post("/send-register-otp", sendRegisterOtp);
router.post("/register", register);
router.post("/send-login-otp", sendLoginOtp);
router.post("/login-otp", loginOtp);
router.post("/google", googleLogin);
router.get("/google/client-id", googleClientId);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.get("/profile", protect, profile);

// Change Password
router.put(
  "/password",
  protect,
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);

    if (!user || !(await user.matchPassword(currentPassword))) {
      res.status(400);
      throw new Error("Invalid current password");
    }

    user.password = newPassword;
    await user.save();
    res.json({ message: "Password updated successfully" });
  })
);

// Update profile details
router.put(
  "/profile",
  protect,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
    user.name = req.body.name || user.name;
    user.phone = req.body.phone || user.phone;
    user.address = req.body.address || user.address;
    user.profilePicture = req.body.profilePicture || user.profilePicture;
    
    await user.save();
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      address: user.address,
      profilePicture: user.profilePicture,
      walletBalance: user.walletBalance,
      rewardPoints: user.rewardPoints,
      addresses: user.addresses
    });
  })
);

// Add Saved Address
router.post(
  "/addresses",
  protect,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
    const { fullName, phone, address, city, pincode } = req.body;
    user.addresses.push({ fullName, phone, address, city, pincode });
    await user.save();
    res.json(user.addresses);
  })
);

// Delete Saved Address
router.delete(
  "/addresses/:id",
  protect,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
    user.addresses = user.addresses.filter((addr) => addr._id.toString() !== req.params.id);
    await user.save();
    res.json(user.addresses);
  })
);

// Get Wishlist
router.get(
  "/wishlist",
  protect,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).populate("wishlist");
    res.json(user.wishlist || []);
  })
);

// Add to Wishlist
router.post(
  "/wishlist/:id",
  protect,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);
    const productId = req.params.id;

    if (!user.wishlist.includes(productId)) {
      user.wishlist.push(productId);
      await user.save();
    }
    res.json(user.wishlist);
  })
);

// Remove from Wishlist
router.delete(
  "/wishlist/:id",
  protect,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);
    user.wishlist = user.wishlist.filter((id) => id.toString() !== req.params.id);
    await user.save();
    res.json(user.wishlist);
  })
);

// Wallet Deposit (simulated)
router.post(
  "/wallet/deposit",
  protect,
  asyncHandler(async (req, res) => {
    const { amount } = req.body;
    const user = await User.findById(req.user._id);
    user.walletBalance += Number(amount);
    user.rewardPoints += Math.floor(Number(amount) * 0.05); // 5% reward points bonus
    await user.save();
    res.json({ walletBalance: user.walletBalance, rewardPoints: user.rewardPoints });
  })
);

// Admin: Get customer list
router.get(
  "/users",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const users = await User.find({ role: "customer" }).sort({ createdAt: -1 });
    res.json(users);
  })
);

// Admin: Delete user
router.delete(
  "/users/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
    await user.deleteOne();
    res.json({ message: "Customer deleted successfully" });
  })
);

// Admin: Get delivery persons list
router.get(
  "/delivery-persons",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const deliveryPersons = await User.find({ role: "delivery" }).sort({ createdAt: -1 });
    res.json(deliveryPersons);
  })
);

// Admin: Create delivery person
router.post(
  "/delivery-persons",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { name, email, phone, password, address } = req.body;

    const exists = await User.findOne({ email });
    if (exists) {
      res.status(400);
      throw new Error("User with this email already exists");
    }

    const deliveryPerson = await User.create({
      name,
      email,
      phone,
      password,
      address,
      role: "delivery"
    });

    res.status(201).json(deliveryPerson);
  })
);

// Admin: Update delivery person
router.put(
  "/delivery-persons/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { name, email, phone, password, address } = req.body;
    const user = await User.findById(req.params.id);

    if (!user || user.role !== "delivery") {
      res.status(404);
      throw new Error("Delivery partner not found");
    }

    user.name = name || user.name;
    user.email = email || user.email;
    user.phone = phone || user.phone;
    user.address = address || user.address;

    if (password) {
      user.password = password;
    }

    const updatedUser = await user.save();
    res.json(updatedUser);
  })
);

// Admin: Delete delivery person
router.delete(
  "/delivery-persons/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user || user.role !== "delivery") {
      res.status(404);
      throw new Error("Delivery partner not found");
    }
    await user.deleteOne();
    res.json({ message: "Delivery partner deleted successfully" });
  })
);

export default router;
