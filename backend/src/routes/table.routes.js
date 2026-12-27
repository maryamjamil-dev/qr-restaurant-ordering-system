const router = require("express").Router();
const c = require("../controllers/table.controller");
const { protect, allowRoles } = require("../middleware/auth.middleware");

router.get("/", protect, allowRoles("admin", "kitchen"), c.getTables);
router.post("/", protect, allowRoles("admin"), c.createTable);
router.get("/:token", c.getByToken);
router.patch("/:id/session", protect, allowRoles("admin", "kitchen"), c.setSession);

module.exports = router;