import express from "express";
import asyncHandler from "express-async-handler";
import SupportTicket from "../models/SupportTicket.js";
import { adminOnly, protect } from "../middleware/auth.js";

const router = express.Router();

// Get current user's tickets
router.get(
  "/mine",
  protect,
  asyncHandler(async (req, res) => {
    const tickets = await SupportTicket.find({ user: req.user._id }).sort({ updatedAt: -1 });
    res.json(tickets);
  })
);

// Submit a new ticket
router.post(
  "/",
  protect,
  asyncHandler(async (req, res) => {
    const { subject, description } = req.body;
    const ticket = await SupportTicket.create({
      user: req.user._id,
      userName: req.user.name,
      subject,
      description,
      messages: [{ sender: "customer", senderName: req.user.name, message: description }]
    });
    res.status(201).json(ticket);
  })
);

// Add message to ticket (user or admin)
router.post(
  "/:id/message",
  protect,
  asyncHandler(async (req, res) => {
    const { message } = req.body;
    const ticket = await SupportTicket.findById(req.params.id);

    if (!ticket) {
      res.status(404);
      throw new Error("Support ticket not found");
    }

    // Verify ownership
    if (req.user.role !== "admin" && ticket.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("Access denied");
    }

    ticket.messages.push({
      sender: req.user.role === "admin" ? "admin" : "customer",
      senderName: req.user.name,
      message
    });
    
    // Auto re-open status on customer reply
    if (req.user.role !== "admin") {
      ticket.status = "Open";
    }

    await ticket.save();
    res.json(ticket);
  })
);

// Close ticket
router.put(
  "/:id/close",
  protect,
  asyncHandler(async (req, res) => {
    const ticket = await SupportTicket.findById(req.params.id);
    if (!ticket) {
      res.status(404);
      throw new Error("Support ticket not found");
    }

    // Verify ownership
    if (req.user.role !== "admin" && ticket.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("Access denied");
    }

    ticket.status = "Closed";
    await ticket.save();
    res.json(ticket);
  })
);

// Admin: Get all tickets
router.get(
  "/admin",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const tickets = await SupportTicket.find({}).sort({ status: 1, updatedAt: -1 });
    res.json(tickets);
  })
);

export default router;
