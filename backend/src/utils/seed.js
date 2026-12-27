require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User.model");

(async () => {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.log("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env");
    process.exit(1);
  }
  await connectDB();
  await User.updateOne(
    { email: ADMIN_EMAIL.toLowerCase() },
    { name: "Admin", passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 10), role: "admin" },
    { upsert: true }
  );
  console.log("Admin ready");
  await mongoose.disconnect();
})();