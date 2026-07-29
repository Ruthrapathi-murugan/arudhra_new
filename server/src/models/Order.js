import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    image: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [orderItemSchema],
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      pincode: { type: String, required: true }
    },
    billingAddress: {
      fullName: { type: String },
      phone: { type: String },
      address: { type: String },
      city: { type: String },
      pincode: { type: String }
    },
    paymentMethod: { type: String, enum: ["Cash on Delivery", "Online Payment", "Wallet"], default: "Cash on Delivery" },
    paymentStatus: { type: String, enum: ["Pending", "Paid"], default: "Pending" },
    paymentResult: { id: String, status: String, email: String },
    itemsPrice: { type: Number, required: true },
    taxPrice: { type: Number, required: true, default: 0 },
    shippingPrice: { type: Number, required: true, default: 0 },
    totalPrice: { type: Number, required: true },
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Packed", "Shipped", "Out for Delivery", "Delivered", "Cancelled", "Returned", "Refunded"],
      default: "Pending"
    },
    expectedDeliveryDate: { type: Date },
    deliveryPerson: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    deliveryLocation: {
      lat: { type: Number, default: 10.4534 },
      lng: { type: Number, default: 77.5195 }
    },
    isOnTrip: { type: Boolean, default: false },
    timeline: {
      confirmedAt: { type: Date },
      packedAt: { type: Date },
      shippedAt: { type: Date },
      outForDeliveryAt: { type: Date },
      deliveredAt: { type: Date },
      cancelledAt: { type: Date }
    }
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);

export default Order;
