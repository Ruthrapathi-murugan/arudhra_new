import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    category: { type: String, required: true, trim: true },
    subCategory: { type: String, default: "", trim: true },
    brand: { type: String, default: "Aarudhra Smart Store", trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    image: { type: String, required: true },
    multipleImages: [{ type: String }],
    stock: { type: Number, required: true, min: 0, default: 0 },
    rating: { type: Number, default: 4.3, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
    sku: { type: String, default: "" },
    barcode: { type: String, default: "" },
    gstPercentage: { type: Number, default: 18 },
    variants: {
      sizes: [{ type: String }],
      colors: [{ type: String }],
      weight: { type: String, default: "" }
    },
    metaTitle: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
    isFeatured: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    isOffer: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false }
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);

export default Product;
