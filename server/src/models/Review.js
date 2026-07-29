import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
    adminReply: { type: String, default: "" },
    isApproved: { type: Boolean, default: true } // auto-approve for demonstration, filterable by admin
  },
  { timestamps: true }
);

const Review = mongoose.model("Review", reviewSchema);

export default Review;
