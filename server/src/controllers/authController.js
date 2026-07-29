import asyncHandler from "express-async-handler";
import User from "../models/User.js";
import OTP from "../models/OTP.js";
import { createAccessToken, createRefreshToken } from "../utils/token.js";
import { sendOtpEmail } from "../services/emailService.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";

function sendAuthCookies(res, user) {
  const accessToken = createAccessToken(user);
  const refreshToken = createRefreshToken(user);

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "Lax",
    maxAge: 15 * 60 * 1000 // 15 minutes
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "Lax",
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
}

function authPayload(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    address: user.address
  };
}

export const sendRegisterOtp = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    res.status(400);
    throw new Error("Email is required");
  }

  // Check if user already exists
  const exists = await User.findOne({ email });
  if (exists) {
    res.status(409);
    throw new Error("Email already registered");
  }

  // Generate 6-digit random code
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  // Save to database, overwriting if existing
  await OTP.findOneAndUpdate(
    { email },
    { otp, createdAt: new Date() },
    { upsert: true, new: true }
  );

  // Send email
  const emailRes = await sendOtpEmail({ recipientEmail: email, otp });

  if (emailRes && emailRes.demo) {
    res.json({ success: true, message: "OTP sent successfully (Demo Mode)", otp });
  } else {
    res.json({ success: true, message: "OTP sent successfully" });
  }
});

export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, address, otp } = req.body;

  if (!otp) {
    res.status(400);
    throw new Error("Verification code (OTP) is required");
  }

  // Check if user already exists
  const exists = await User.findOne({ email });
  if (exists) {
    res.status(409);
    throw new Error("Email already registered");
  }

  // Find and verify OTP
  const otpRecord = await OTP.findOne({ email });
  if (!otpRecord || otpRecord.otp !== otp) {
    res.status(400);
    throw new Error("Invalid or expired verification code (OTP)");
  }

  // Verification successful, delete OTP record
  await otpRecord.deleteOne();

  const user = await User.create({ name, email, phone, password, address });
  sendAuthCookies(res, user);
  res.status(201).json(authPayload(user));
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  sendAuthCookies(res, user);
  res.json(authPayload(user));
});

export const profile = asyncHandler(async (req, res) => {
  res.json(req.user);
});

export const refresh = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) {
    res.status(401);
    throw new Error("Not authorized, refresh token missing");
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      res.status(401);
      throw new Error("Not authorized, user not found");
    }

    sendAuthCookies(res, user); // sliding window
    res.json({ user: authPayload(user) });
  } catch (err) {
    res.status(401);
    throw new Error("Not authorized, token invalid or expired");
  }
});

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie("accessToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "Lax"
  });
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "Lax"
  });
  res.json({ success: true, message: "Logged out successfully" });
});

export const googleClientId = asyncHandler(async (req, res) => {
  res.json({ clientId: process.env.GOOGLE_CLIENT_ID || "1025539521764-dummyclientid.apps.googleusercontent.com" });
});

export const sendLoginOtp = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    res.status(400);
    throw new Error("Email is required");
  }

  // Check if user exists
  const user = await User.findOne({ email });
  if (!user) {
    res.status(404);
    throw new Error("No account found with this email. Please register first.");
  }

  // Generate 6-digit random code
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  // Save to database, overwriting if existing
  await OTP.findOneAndUpdate(
    { email },
    { otp, createdAt: new Date() },
    { upsert: true, new: true }
  );

  // Send email
  const emailRes = await sendOtpEmail({ recipientEmail: email, otp });

  if (emailRes && emailRes.demo) {
    res.json({ success: true, message: "OTP sent successfully (Demo Mode)", otp });
  } else {
    res.json({ success: true, message: "OTP sent successfully" });
  }
});

export const loginOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  if (!otp) {
    res.status(400);
    throw new Error("Verification code (OTP) is required");
  }

  // Find user
  const user = await User.findOne({ email });
  if (!user) {
    res.status(404);
    throw new Error("No account found with this email.");
  }

  // Find and verify OTP
  const otpRecord = await OTP.findOne({ email });
  if (!otpRecord || otpRecord.otp !== otp) {
    res.status(400);
    throw new Error("Invalid or expired verification code (OTP)");
  }

  // Verification successful, delete OTP record
  await otpRecord.deleteOne();

  sendAuthCookies(res, user);
  res.json(authPayload(user));
});

export const googleLogin = asyncHandler(async (req, res) => {
  const { credential } = req.body;

  if (!credential) {
    res.status(400);
    throw new Error("Google credential token is required");
  }

  // Verify the ID token using Google API
  const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${credential}`);
  const payload = await verifyRes.json();

  if (!verifyRes.ok || !payload.email) {
    res.status(401);
    throw new Error(payload.error_description || "Invalid Google ID token");
  }

  const email = payload.email.toLowerCase().trim();
  const name = payload.name || payload.given_name || "Google User";

  // Check if user exists
  let user = await User.findOne({ email });

  if (!user) {
    // Register as new customer with a random password
    const randomPassword = crypto.randomBytes(16).toString("hex");
    user = await User.create({
      name,
      email,
      phone: "",
      password: randomPassword,
      role: "customer",
      address: ""
    });
  }

  sendAuthCookies(res, user);
  res.json(authPayload(user));
});
