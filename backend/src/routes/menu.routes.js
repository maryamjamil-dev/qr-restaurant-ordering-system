const router = require("express").Router();
const c = require("../controllers/menu.controller");
const { protect, allowRoles } = require("../middleware/auth.middleware");

router.get("/", c.getMenu);
router.post("/", protect, allowRoles("admin"), c.createItem);
router.put("/:id", protect, allowRoles("admin"), c.updateItem);
router.delete("/:id", protect, allowRoles("admin"), c.deleteItem);

module.exports = router;