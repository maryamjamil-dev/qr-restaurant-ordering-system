const router = require("express").Router();
const c = require("../controllers/order.controller");
const { protect, allowRoles } = require("../middleware/auth.middleware");

router.post("/", c.createOrder);
router.get("/table/:token", c.getTableOrders);
router.get("/", protect, allowRoles("admin", "kitchen"), c.getOrders);
router.patch("/:id/status", protect, allowRoles("kitchen", "admin"), c.updateStatus);

module.exports = router;