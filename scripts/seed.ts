/**
 * Seed script — run with: npm run seed
 * Requires MONGODB_URI in .env.local
 */
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import * as dotenv from "dotenv";
import { resolve } from "path";

dotenv.config({ path: resolve(process.cwd(), ".env.local") });

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("Set MONGODB_URI in .env.local");
  process.exit(1);
}

const UserSchema = new mongoose.Schema({
  email: String,
  passwordHash: String,
  name: String,
  plan: { type: String, default: "free" },
  numberFormat: { type: String, default: "indian" },
  createdAt: { type: Date, default: Date.now },
});

const BudgetSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  title: String,
  totalBudget: Number,
  currency: { type: String, default: "INR" },
  weddingDate: Date,
  guestCount: Number,
  shareToken: String,
  createdAt: { type: Date, default: Date.now },
});

const CategorySchema = new mongoose.Schema({
  budgetId: mongoose.Schema.Types.ObjectId,
  name: String,
  allocatedAmount: Number,
  sortOrder: Number,
});

const VendorSchema = new mongoose.Schema({
  budgetId: mongoose.Schema.Types.ObjectId,
  categoryId: mongoose.Schema.Types.ObjectId,
  name: String,
  quotedAmount: Number,
  depositPaid: Number,
  balanceDue: Number,
  dueDate: Date,
  status: String,
  contactName: String,
  contactPhone: String,
  contactEmail: String,
  notes: String,
});

async function seed() {
  await mongoose.connect(MONGODB_URI!);

  const User = mongoose.models.User || mongoose.model("User", UserSchema);
  const Budget = mongoose.models.Budget || mongoose.model("Budget", BudgetSchema);
  const Category = mongoose.models.Category || mongoose.model("Category", CategorySchema);
  const Vendor = mongoose.models.Vendor || mongoose.model("Vendor", VendorSchema);

  await Promise.all([
    User.deleteMany({ email: "demo@theledger.app" }),
  ]);

  const passwordHash = await bcrypt.hash("demo12345", 12);
  const user = await User.create({
    email: "demo@theledger.app",
    passwordHash,
    name: "Ananya & Rohan",
    plan: "free",
    numberFormat: "indian",
  });

  const budget = await Budget.create({
    userId: user._id,
    title: "Ananya & Rohan — December 2026",
    totalBudget: 3500000,
    currency: "INR",
    weddingDate: new Date("2026-12-12"),
    guestCount: 350,
    shareToken: nanoid(24),
  });

  const categories = await Category.insertMany([
    { budgetId: budget._id, name: "Venue", allocatedAmount: 800000, sortOrder: 0 },
    { budgetId: budget._id, name: "Catering", allocatedAmount: 1000000, sortOrder: 1 },
    { budgetId: budget._id, name: "Photography", allocatedAmount: 250000, sortOrder: 2 },
    { budgetId: budget._id, name: "Decor", allocatedAmount: 350000, sortOrder: 3 },
    { budgetId: budget._id, name: "Attire", allocatedAmount: 200000, sortOrder: 4 },
    { budgetId: budget._id, name: "Music", allocatedAmount: 150000, sortOrder: 5 },
    { budgetId: budget._id, name: "Makeup & Mehendi", allocatedAmount: 80000, sortOrder: 6 },
    { budgetId: budget._id, name: "Misc", allocatedAmount: 120000, sortOrder: 7 },
  ]);

  const [venue, catering, photo, decor, attire, music] = categories;

  const now = new Date();
  const inTwoWeeks = new Date(now);
  inTwoWeeks.setDate(inTwoWeeks.getDate() + 14);
  const inFiveDays = new Date(now);
  inFiveDays.setDate(inFiveDays.getDate() + 5);
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 3);

  await Vendor.insertMany([
    {
      budgetId: budget._id,
      categoryId: venue._id,
      name: "The Leela Palace",
      quotedAmount: 750000,
      depositPaid: 300000,
      balanceDue: 450000,
      dueDate: inTwoWeeks,
      status: "booked",
      contactName: "Priya Menon",
      contactPhone: "+91 98765 11122",
      contactEmail: "priya@leela.example",
    },
    {
      budgetId: budget._id,
      categoryId: catering._id,
      name: "Spice Route Catering",
      quotedAmount: 980000,
      depositPaid: 200000,
      balanceDue: 780000,
      dueDate: inFiveDays,
      status: "booked",
      contactName: "Arjun Sethi",
      contactEmail: "arjun@spiceroute.example",
    },
    {
      budgetId: budget._id,
      categoryId: photo._id,
      name: "Studio Saffron",
      quotedAmount: 240000,
      depositPaid: 240000,
      balanceDue: 0,
      dueDate: null,
      status: "paid",
      contactName: "Meera Kapoor",
    },
    {
      budgetId: budget._id,
      categoryId: attire._id,
      name: "Atelier Saffron Silk",
      quotedAmount: 180000,
      depositPaid: 90000,
      balanceDue: 90000,
      dueDate: yesterday,
      status: "overdue",
      contactName: "Diane Wu",
      notes: "Final fitting scheduled",
    },
    {
      budgetId: budget._id,
      categoryId: decor._id,
      name: "Bloom & Mandap Co.",
      quotedAmount: 320000,
      depositPaid: 0,
      balanceDue: 320000,
      dueDate: null,
      status: "quoted",
      contactEmail: "hello@bloommandap.example",
    },
    {
      budgetId: budget._id,
      categoryId: music._id,
      name: "DJ Rohan & Dhol Ensemble",
      quotedAmount: 140000,
      depositPaid: 70000,
      balanceDue: 70000,
      dueDate: inTwoWeeks,
      status: "booked",
    },
  ]);

  console.log("\n✓ Demo data seeded successfully\n");
  console.log("  Login:  demo@theledger.app");
  console.log("  Pass:   demo12345");
  console.log(`  Share:  /share/${budget.shareToken}\n`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
