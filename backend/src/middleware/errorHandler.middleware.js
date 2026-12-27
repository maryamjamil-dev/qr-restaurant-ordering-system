const errorHandler = (err, req, res, next) => {
  if (err.name === "ValidationError") return res.status(400).json({ message: err.message });
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid id or value" });
  if (err.code === 11000) return res.status(409).json({ message: "Already exists" });

  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ message: status === 500 ? "Server error" : err.message });
};

module.exports = errorHandler;