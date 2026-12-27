const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
  if (process.env.AUTH_OFF === "true") return next(); // TESTING ONLY

  const [type, token] = (req.headers.authorization || "").split(" ");
  if (type !== "Bearer" || !token) {
    return res.status(401).json({ message: "Login required" });
  }
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
  next();
};

const allowRoles = (...roles) => (req, res, next) => {
  if (process.env.AUTH_OFF === "true") return next(); // TESTING ONLY

  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: "Access denied" });
  }
  next();
};

module.exports = { protect, allowRoles };