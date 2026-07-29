import asyncHandler from "express-async-handler";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import { sendOrderEmail } from "../services/emailService.js";
import { sendWhatsAppNotification, buildOrderWhatsAppText, buildStatusUpdateWhatsAppText } from "../services/whatsappService.js";

export const createOrder = asyncHandler(async (req, res) => {
  const { items = [], shippingAddress, billingAddress, paymentMethod, paymentResult, discountAmount = 0 } = req.body;

  if (!shippingAddress || !shippingAddress.city || shippingAddress.city.trim().toLowerCase() !== "palani") {
    res.status(400);
    throw new Error("We currently deliver only within Palani. Please specify a shipping address in Palani.");
  }

  if (!items.length) {
    res.status(400);
    throw new Error("Order must contain at least one item");
  }

  const ids = items.map((item) => item.product);
  const products = await Product.find({ _id: { $in: ids } });

  const orderItems = items.map((item) => {
    const product = products.find((entry) => entry._id.toString() === item.product);
    if (!product) {
      res.status(400);
      throw new Error("Product in cart no longer exists");
    }
    return {
      product: product._id,
      name: product.name,
      image: product.image,
      price: product.price,
      quantity: Number(item.quantity)
    };
  });

  const itemsPrice = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const taxPrice = Math.round(itemsPrice * 0.18); // 18% GST tax
  const shippingPrice = itemsPrice > 999 ? 0 : 49;
  
  // Calculate total price after discount
  const rawTotal = itemsPrice + taxPrice + shippingPrice - Number(discountAmount);
  const totalPrice = rawTotal > 0 ? rawTotal : 0;

  // Wallet balance deduction check
  if (paymentMethod === "Wallet") {
    const user = await User.findById(req.user._id);
    if (user.walletBalance < totalPrice) {
      res.status(400);
      throw new Error(`Insufficient wallet balance. You need ₹${totalPrice.toLocaleString("en-IN")}, but have ₹${user.walletBalance.toLocaleString("en-IN")}`);
    }
    user.walletBalance -= totalPrice;
    user.rewardPoints += Math.floor(itemsPrice * 0.01); // 1% points multiplier
    await user.save();
  }

  // Deduct products stock
  for (const item of orderItems) {
    const product = products.find((entry) => entry._id.toString() === item.product.toString());
    if (product) {
      product.stock = Math.max(0, product.stock - item.quantity);
      await product.save();
    }
  }

  const expectedDeliveryDate = new Date();
  expectedDeliveryDate.setDate(expectedDeliveryDate.getDate() + 4); // 4 days delivery estimate

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingAddress,
    billingAddress: billingAddress || shippingAddress,
    paymentMethod,
    paymentStatus: paymentMethod === "Wallet" || paymentMethod === "Online Payment" ? "Paid" : "Pending",
    paymentResult,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
    status: "Pending",
    expectedDeliveryDate,
    timeline: {
      confirmedAt: new Date()
    }
  });

  // Asynchronously trigger Email & WhatsApp Notifications to Customer & Admin
  try {
    const user = await User.findById(req.user._id);
    const adminEmail = process.env.ADMIN_EMAIL || "admin@aarudhrasmartstore.com";
    const adminPhone = process.env.ADMIN_WHATSAPP_NUMBER || "+918148539529";

    // 1. Customer Email
    if (user?.email) {
      sendOrderEmail({ order, user, recipientEmail: user.email, recipientName: user.name, isAdmin: false }).catch(console.error);
    }
    // 2. Customer WhatsApp
    const customerPhone = user?.phone || shippingAddress?.phone;
    if (customerPhone) {
      const customerText = buildOrderWhatsAppText(order, user, false);
      sendWhatsAppNotification({ phone: customerPhone, message: customerText, isAdmin: false }).catch(console.error);
    }

    // 3. Admin Email
    sendOrderEmail({ order, user, recipientEmail: adminEmail, recipientName: "Administrator", isAdmin: true }).catch(console.error);
    // 4. Admin WhatsApp
    const adminText = buildOrderWhatsAppText(order, user, true);
    sendWhatsAppNotification({ phone: adminPhone, message: adminText, isAdmin: true }).catch(console.error);
  } catch (notifyErr) {
    console.error("Failed to process order notifications:", notifyErr);
  }

  res.status(201).json(order);
});

export const myOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate("user", "name email phone")
    .populate("deliveryPerson", "name email phone");

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  // Verify ownership (allow assigned delivery person to view details too)
  const isAssignedDelivery = order.deliveryPerson?._id.toString() === req.user._id.toString();
  if (req.user.role !== "admin" && !isAssignedDelivery && order.user._id.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Access denied");
  }

  res.json(order);
});

export const allOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({})
    .populate("user", "name email phone")
    .populate("deliveryPerson", "name email phone")
    .sort({ createdAt: -1 });
  res.json(orders);
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  const newStatus = req.body.status;
  order.status = newStatus || order.status;

  // Initialize timeline if not present
  if (!order.timeline) order.timeline = {};
  
  if (newStatus === "Confirmed") order.timeline.confirmedAt = new Date();
  if (newStatus === "Packed") order.timeline.packedAt = new Date();
  if (newStatus === "Shipped") order.timeline.shippedAt = new Date();
  if (newStatus === "Out for Delivery") {
    order.timeline.outForDeliveryAt = new Date();
    // Start live tracking simulation
    import("../utils/deliverySimulation.js").then(({ startDeliverySimulation }) => {
      startDeliverySimulation(order._id);
    }).catch(console.error);
  }
  if (newStatus === "Delivered") {
    order.timeline.deliveredAt = new Date();
    order.paymentStatus = "Paid"; // paid on delivery complete
    
    // Add reward points for delivery completion
    const user = await User.findById(order.user);
    if (user) {
      user.rewardPoints += Math.floor(order.itemsPrice * 0.02); // 2% reward points completed!
      await user.save();
    }
  }
  if (newStatus === "Cancelled") {
    order.timeline.cancelledAt = new Date();
    // refund wallet payment if cancelled
    if (order.paymentMethod === "Wallet" && order.paymentStatus === "Paid") {
      const user = await User.findById(order.user);
      if (user) {
        user.walletBalance += order.totalPrice;
        await user.save();
      }
      order.paymentStatus = "Pending";
    }
  }

  await order.save();

  // Asynchronously trigger Status Update Notifications to Customer
  try {
    const user = await User.findById(order.user);
    if (user) {
      if (user.email) {
        sendOrderEmail({
          order,
          user,
          recipientEmail: user.email,
          recipientName: user.name,
          isAdmin: false,
          customTitle: `Order #${order._id.toString().slice(-6).toUpperCase()} Status Update: ${order.status}`
        }).catch(console.error);
      }
      const customerPhone = user.phone || order.shippingAddress?.phone;
      if (customerPhone) {
        const statusText = buildStatusUpdateWhatsAppText(order, user);
        sendWhatsAppNotification({ phone: customerPhone, message: statusText, isAdmin: false }).catch(console.error);
      }
    }
  } catch (statusNotifyErr) {
    console.error("Failed to send status update notification:", statusNotifyErr);
  }

  res.json(order);
});

// Admin: Get list of all delivery persons
export const getDeliveryPersons = asyncHandler(async (req, res) => {
  const deliveryPersons = await User.find({ role: "delivery" }).select("name email phone");
  res.json(deliveryPersons);
});

// Admin: Assign delivery person to an order
export const assignDeliveryPerson = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  order.deliveryPerson = req.body.deliveryPersonId || null;
  await order.save();

  const updatedOrder = await Order.findById(order._id)
    .populate("user", "name email phone")
    .populate("deliveryPerson", "name email phone");

  res.json(updatedOrder);
});

// Delivery Agent: Get assigned orders
export const getMyAssignedOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ deliveryPerson: req.user._id })
    .populate("user", "name email phone")
    .sort({ createdAt: -1 });
  res.json(orders);
});

// Delivery Agent: Update delivery status
export const updateOrderDeliveryStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  // Verify permission: Must be assigned delivery agent or admin
  const isAssigned = order.deliveryPerson?.toString() === req.user._id.toString();
  if (!isAssigned && req.user.role !== "admin") {
    res.status(403);
    throw new Error("Access denied: Not assigned to this order");
  }

  const { status } = req.body;
  if (!["Out for Delivery", "Delivered"].includes(status)) {
    res.status(400);
    throw new Error("Invalid status update for delivery agent");
  }

  order.status = status;
  if (!order.timeline) order.timeline = {};
  
  if (status === "Out for Delivery") {
    order.timeline.outForDeliveryAt = new Date();
    // Start live tracking simulation
    import("../utils/deliverySimulation.js").then(({ startDeliverySimulation }) => {
      startDeliverySimulation(order._id);
    }).catch(console.error);
  }
  if (status === "Delivered") {
    order.timeline.deliveredAt = new Date();
    order.paymentStatus = "Paid"; // For Cash on Delivery, mark as paid when delivered
  }

  await order.save();

  // Send WhatsApp notification
  try {
    const user = await User.findById(order.user);
    const customerPhone = user?.phone || order.shippingAddress?.phone;
    if (customerPhone) {
      const msg = `[Aarudhra Smart Store] Your order #${order._id.toString().slice(-6).toUpperCase()} is now *${status}*. Delivery Partner: ${req.user.name}.`;
      sendWhatsAppNotification({ phone: customerPhone, message: msg, isAdmin: false }).catch(console.error);
    }
  } catch (err) {
    console.error("WhatsApp notification error:", err);
  }

  res.json(order);
});
