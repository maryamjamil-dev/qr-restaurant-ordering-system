const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User.model");

const login = async (req, res) => {
  const { email, password } = req.body || {};
  console.log("body:", req.body);

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  console.log("db:", User.db.name, "| user:", user && user.email, "| hash:", !!user?.passwordHash);

  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  console.log("password ok:", !!ok);

  if (!ok) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });

  res.json({ token, user: { id: user._id, name: user.name, role: user.role } });
};

module.exports = { login };