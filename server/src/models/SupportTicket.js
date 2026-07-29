import mongoose from "mongoose";

const ticketMessageSchema = new mongoose.Schema(
  {
    sender: { type: String, enum: ["customer", "admin"], required: true },
    senderName: { type: String, required: true },
    message: { type: String, required: true }
  },
  { timestamps: true }
);

const supportTicketSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String, required: true },
    subject: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    status: { type: String, enum: ["Open", "Closed"], default: "Open" },
    messages: [ticketMessageSchema]
  },
  { timestamps: true }
);

const SupportTicket = mongoose.model("SupportTicket", supportTicketSchema);

export default SupportTicket;
