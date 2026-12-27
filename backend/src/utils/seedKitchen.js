require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User.model");

(async () => {
  const { KITCHEN_PASSWORD } = process.env;
  if (!KITCHEN_PASSWORD) {
    console.log("Set KITCHEN_PASSWORD in .env");
    process.exit(1);
  }
  await connectDB();
  await User.updateOne(
    { email: "kitchen@test.com" },
    { name: "Kitchen", passwordHash: await bcrypt.hash(KITCHEN_PASSWORD, 10), role: "kitchen" },
    { upsert: true }
  );
  console.log("Kitchen user ready");
  await mongoose.disconnect();
})();