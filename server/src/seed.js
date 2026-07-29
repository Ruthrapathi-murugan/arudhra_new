import dotenv from "dotenv";
import { connectDb } from "./config/db.js";
import Product from "./models/Product.js";
import User from "./models/User.js";
import Coupon from "./models/Coupon.js";
import Review from "./models/Review.js";
import SupportTicket from "./models/SupportTicket.js";

dotenv.config();

const imageBase = "https://images.unsplash.com";

const products = [
  {
    name: "Premium School Bag",
    slug: "premium-school-bag",
    category: "School Essentials",
    subCategory: "Bags",
    brand: "Wildcraft",
    description: "Durable multi-compartment school bag for daily classes and tuition. Water-resistant nylon fabric, padded shoulder straps, and premium metal zippers.",
    price: 899,
    mrp: 1299,
    image: `${imageBase}/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80`,
    multipleImages: [
      `${imageBase}/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80`,
      `${imageBase}/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=900&q=80`
    ],
    stock: 25,
    rating: 4.8,
    numReviews: 3,
    sku: "SCH-BAG-WLD-01",
    barcode: "8901234567890",
    gstPercentage: 18,
    variants: {
      sizes: ["Medium", "Large"],
      colors: ["Red", "Blue", "Black"],
      weight: "650g"
    },
    metaTitle: "Premium Wildcraft School Bag | Aarudhra Smart Store",
    metaDescription: "Buy durable multi-compartment school bag for daily school and classes. Shop online at Palani's top store.",
    isFeatured: true,
    isTrending: true,
    isBestSeller: true
  },
  {
    name: "Kids Lunch Box Set",
    slug: "kids-lunch-box-set",
    category: "School Essentials",
    subCategory: "Lunch Boxes",
    brand: "Milton",
    description: "Leak-resistant insulated lunch box with spoon and compact steel containers. Keeps food hot for up to 4 hours.",
    price: 249,
    mrp: 399,
    image: `${imageBase}/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80`,
    multipleImages: [
      `${imageBase}/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80`
    ],
    stock: 40,
    rating: 4.2,
    numReviews: 2,
    sku: "SCH-BOX-MIL-02",
    barcode: "8901234567891",
    gstPercentage: 12,
    variants: {
      sizes: ["500ml", "800ml"],
      colors: ["Pink", "Green", "Cyan"],
      weight: "350g"
    },
    isOffer: true
  },
  {
    name: "Birthday Decoration Combo",
    slug: "birthday-decoration-combo",
    category: "Birthday Decoration",
    subCategory: "Combos",
    brand: "PartyProps",
    description: "Premium pastel balloons (50pcs), Happy Birthday banner, ribbons, and decorative glue drops for home celebrations.",
    price: 499,
    mrp: 799,
    image: `${imageBase}/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=900&q=80`,
    multipleImages: [
      `${imageBase}/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=900&q=80`
    ],
    stock: 30,
    rating: 4.5,
    numReviews: 1,
    sku: "BDY-DEC-PRP-03",
    barcode: "8901234567892",
    gstPercentage: 18,
    isFeatured: true,
    isOffer: true
  },
  {
    name: "Cricket Bat and Tennis Ball Kit",
    slug: "cricket-bat-tennis-ball-kit",
    category: "Sports Items",
    subCategory: "Cricket",
    brand: "DSC",
    description: "Lightweight popular willow cricket bat with 3 high bounce tennis balls for casual street and outdoor play.",
    price: 699,
    mrp: 999,
    image: `${imageBase}/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=900&q=80`,
    multipleImages: [
      `${imageBase}/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=900&q=80`
    ],
    stock: 18,
    rating: 4.4,
    numReviews: 2,
    sku: "SPT-KIT-DSC-04",
    barcode: "8901234567893",
    gstPercentage: 12,
    isTrending: true
  },
  {
    name: "Stainless Steel Dinner Set",
    slug: "stainless-steel-dinner-set",
    category: "Stainless Steel",
    subCategory: "Plates",
    brand: "Prestige",
    description: "Heavy gauge food-grade stainless steel plates (6pcs), tumblers (6pcs), and dessert bowls (6pcs) for everyday family meals.",
    price: 1299,
    mrp: 1799,
    image: `${imageBase}/photo-1585664811087-47f65abbad64?auto=format&fit=crop&w=900&q=80`,
    multipleImages: [
      `${imageBase}/photo-1585664811087-47f65abbad64?auto=format&fit=crop&w=900&q=80`
    ],
    stock: 16,
    rating: 4.7,
    numReviews: 1,
    sku: "STL-SET-PST-05",
    barcode: "8901234567894",
    gstPercentage: 18,
    isFeatured: true,
    isBestSeller: true
  },
  {
    name: "Brass Pooja Diya",
    slug: "brass-pooja-diya",
    category: "Brass Pooja Items",
    subCategory: "Diyas",
    brand: "Giri",
    description: "Traditional pure brass oil lamp/diya with fine detailing for daily pooja, rituals, and festival decorations.",
    price: 349,
    mrp: 549,
    image: `${imageBase}/photo-1601244005535-a48d21d951ac?auto=format&fit=crop&w=900&q=80`,
    multipleImages: [
      `${imageBase}/photo-1601244005535-a48d21d951ac?auto=format&fit=crop&w=900&q=80`
    ],
    stock: 50,
    rating: 4.6,
    numReviews: 2,
    sku: "BRS-DYA-GIR-06",
    barcode: "8901234567895",
    gstPercentage: 5,
    isTrending: true
  },
  {
    name: "Ceramic Tea Cup Set",
    slug: "ceramic-tea-cup-set",
    category: "Glass and Ceramic",
    subCategory: "Cups",
    brand: "ClayCraft",
    description: "Glossy scratch-resistant ceramic tea cups (6pcs) in custom pastel shades. Microwave and dishwasher safe.",
    price: 599,
    mrp: 899,
    image: `${imageBase}/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80`,
    multipleImages: [
      `${imageBase}/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80`
    ],
    stock: 22,
    rating: 4.3,
    numReviews: 1,
    sku: "GLS-CUP-CLA-07",
    barcode: "8901234567896",
    gstPercentage: 12,
    isOffer: true
  },
  {
    name: "Mixer Grinder 750W",
    slug: "mixer-grinder-750w",
    category: "Appliances",
    subCategory: "Grinders",
    brand: "Preethi",
    description: "Powerful 750W copper motor mixer grinder with 3 stainless steel leak-proof jars for Indian spices and batter.",
    price: 2499,
    mrp: 3499,
    image: `${imageBase}/photo-1585515320310-259814833e62?auto=format&fit=crop&w=900&q=80`,
    multipleImages: [
      `${imageBase}/photo-1585515320310-259814833e62?auto=format&fit=crop&w=900&q=80`
    ],
    stock: 10,
    rating: 4.8,
    numReviews: 3,
    sku: "APP-MXR-PRT-08",
    barcode: "8901234567897",
    gstPercentage: 18,
    isFeatured: true,
    isBestSeller: true
  }
];

async function seed() {
  await connectDb();

  // Clear existing collections
  await Product.deleteMany({});
  await User.deleteMany({});
  await Coupon.deleteMany({});
  await Review.deleteMany({});
  await SupportTicket.deleteMany({});

  console.log("Cleared existing collections.");

  // 1. Create Default Users
  const adminUser = await User.create({
    name: "D. Nandhakumar",
    email: "admin@aarudhrasmartstore.com",
    phone: "7418447772",
    password: "Admin@12345",
    role: "admin",
    address: "Aarudhra Smart Store, Palani",
    profilePicture: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80"
  });

  const customerUser = await User.create({
    name: "Test Customer",
    email: "customer@gmail.com",
    phone: "9865073386",
    password: "Password@123",
    role: "customer",
    address: "10, Temple Road, Palani, Tamil Nadu",
    profilePicture: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
    walletBalance: 600,
    rewardPoints: 120,
    addresses: [
      {
        fullName: "Test Customer",
        phone: "9865073386",
        address: "10, Temple Road",
        city: "Palani",
        pincode: "624601"
      }
    ]
  });

  const deliveryUser = await User.create({
    name: "Ramesh Delivery",
    email: "delivery@aarudhrasmartstore.com",
    phone: "9876543210",
    password: "Delivery@123",
    role: "delivery",
    address: "Palani Bus Stand, Palani, Tamil Nadu",
    profilePicture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
  });

  console.log("Seeded Users.");

  // 2. Create Products
  const seededProducts = await Product.insertMany(products);
  console.log("Seeded Products.");

  // 3. Create Default Coupons
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);

  await Coupon.create([
    {
      code: "WELCOME50",
      discountType: "flat",
      value: 50,
      minPurchase: 200,
      expiryDate: nextMonth
    },
    {
      code: "FESTIVAL15",
      discountType: "percentage",
      value: 15,
      minPurchase: 500,
      expiryDate: nextMonth
    },
    {
      code: "AARUDHRA10",
      discountType: "percentage",
      value: 10,
      minPurchase: 100,
      expiryDate: nextMonth
    }
  ]);

  console.log("Seeded Coupons.");

  // 4. Create Reviews
  const firstProd = seededProducts[0];
  const secondProd = seededProducts[1];

  await Review.create([
    {
      product: firstProd._id,
      user: customerUser._id,
      userName: customerUser.name,
      rating: 5,
      comment: "Very durable bag, bought it for my son. Highly spacious and great material!",
      adminReply: "Thank you for shopping at Aarudhra, we look forward to serving you again!",
      isApproved: true
    },
    {
      product: firstProd._id,
      user: customerUser._id,
      userName: customerUser.name,
      rating: 4,
      comment: "Good compartments, zip feels premium.",
      isApproved: true
    },
    {
      product: secondProd._id,
      user: customerUser._id,
      userName: customerUser.name,
      rating: 4,
      comment: "Nice and leak proof, perfect for school kids.",
      isApproved: true
    }
  ]);

  console.log("Seeded Reviews.");

  // 5. Create Support Tickets
  await SupportTicket.create({
    user: customerUser._id,
    userName: customerUser.name,
    subject: "Delivery issue",
    description: "My order hasn't arrived yet. Can you please check?",
    status: "Open",
    messages: [
      {
        sender: "customer",
        senderName: customerUser.name,
        message: "My order hasn't arrived yet. Can you please check?"
      },
      {
        sender: "admin",
        senderName: adminUser.name,
        message: "Hello, we have shipped your items, it should arrive by tomorrow. We will share the tracking link shortly."
      }
    ]
  });

  console.log("Seeded Support Tickets.");
  console.log("Database Seed completed successfully!");
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
